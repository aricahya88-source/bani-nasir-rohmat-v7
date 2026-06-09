'use server';

import { revalidatePath } from 'next/cache';
import type { DocumentVisibility, OtherNoteCategory, ReadingCategory } from '@prisma/client';
import { prisma } from '@/lib/db';
import { dateOrNull, emptyToNull } from '@/lib/format';
import { requireAnyRole } from '@/lib/session';

function intOrNull(value: FormDataEntryValue | null) {
  const str = typeof value === 'string' ? value.trim() : '';
  if (!str) return null;
  const num = Number.parseInt(str, 10);
  return Number.isFinite(num) ? num : null;
}

function visibilityValue(value: FormDataEntryValue | null) {
  return String(value || 'MEMBERS') as DocumentVisibility;
}

export async function createMemorialAction(formData: FormData) {
  const user = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR']);
  const deceasedName = String(formData.get('deceasedName') || '').trim();
  if (!deceasedName) return;

  const memorial = await prisma.memorial.create({
    data: {
      deceasedName,
      personId: emptyToNull(formData.get('personId')),
      branchId: emptyToNull(formData.get('branchId')),
      generation: intOrNull(formData.get('generation')),
      deathDate: dateOrNull(formData.get('deathDate')),
      deathPlace: emptyToNull(formData.get('deathPlace')),
      graveLocation: emptyToNull(formData.get('graveLocation')),
      region: emptyToNull(formData.get('region')),
      prayerNote: emptyToNull(formData.get('prayerNote')),
      notes: emptyToNull(formData.get('notes')),
      visibility: visibilityValue(formData.get('visibility'))
    }
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: 'CREATE',
      entity: 'Memorial',
      entityId: memorial.id,
      after: { deceasedName }
    }
  });

  revalidatePath('/others');
  revalidatePath('/others/arwah');
}

export async function createReadingAction(formData: FormData) {
  const user = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR']);
  const title = String(formData.get('title') || '').trim();
  if (!title) return;

  const reading = await prisma.readingText.create({
    data: {
      title,
      category: String(formData.get('category') || 'DOA') as ReadingCategory,
      arabicText: emptyToNull(formData.get('arabicText')),
      latinText: emptyToNull(formData.get('latinText')),
      translation: emptyToNull(formData.get('translation')),
      sourceNote: emptyToNull(formData.get('sourceNote')),
      notes: emptyToNull(formData.get('notes')),
      sortOrder: intOrNull(formData.get('sortOrder')) || 0,
      isActive: formData.get('isActive') !== 'off',
      visibility: visibilityValue(formData.get('visibility'))
    }
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: 'CREATE',
      entity: 'ReadingText',
      entityId: reading.id,
      after: { title }
    }
  });

  revalidatePath('/others');
  revalidatePath('/others/readings');
}

export async function createOtherNoteAction(formData: FormData) {
  const user = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR']);
  const title = String(formData.get('title') || '').trim();
  const content = String(formData.get('content') || '').trim();
  if (!title || !content) return;

  const note = await prisma.otherNote.create({
    data: {
      title,
      content,
      category: String(formData.get('category') || 'UMUM') as OtherNoteCategory,
      branchId: emptyToNull(formData.get('branchId')),
      visibility: visibilityValue(formData.get('visibility'))
    }
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: 'CREATE',
      entity: 'OtherNote',
      entityId: note.id,
      after: { title }
    }
  });

  revalidatePath('/others');
  revalidatePath('/others/notes');
}
