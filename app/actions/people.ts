'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { put } from '@vercel/blob';
import type { Gender, LifeStatus, RelationshipType } from '@prisma/client';
import { prisma } from '@/lib/db';
import { dateOrNull, emptyToNull, slugify } from '@/lib/format';
import { generateInitialPassword, generateUniqueUsername, localEmailFromUsername } from '@/lib/member-credentials';
import { canManagePeople } from '@/lib/roles';
import { requireAnyRole, requireUser } from '@/lib/session';

const MAX_PROFILE_PHOTO_BYTES = 100 * 1024;
const PROFILE_PHOTO_ERROR = 'foto_100kb';

type LineageType = 'BANI' | 'NON_BANI';

function redirectWithError(path: string, error: string) {
  const separator = path.includes('?') ? '&' : '?';
  redirect(`${path}${separator}error=${error}`);
}

function intOrNull(value: FormDataEntryValue | null) {
  const str = typeof value === 'string' ? value.trim() : '';
  if (!str) return null;
  const num = Number.parseInt(str, 10);
  return Number.isFinite(num) ? num : null;
}

function safeLineageType(value: FormDataEntryValue | null): LineageType {
  return value === 'NON_BANI' ? 'NON_BANI' : 'BANI';
}

function safeGender(value: FormDataEntryValue | null): Gender {
  const gender = String(value || 'UNKNOWN') as Gender;
  return ['MALE', 'FEMALE', 'UNKNOWN'].includes(gender) ? gender : 'UNKNOWN';
}

function safeLifeStatus(value: FormDataEntryValue | null): LifeStatus {
  const status = String(value || 'UNKNOWN') as LifeStatus;
  return ['LIVING', 'DECEASED', 'UNKNOWN'].includes(status) ? status : 'UNKNOWN';
}

async function uploadProfilePhoto(file: FormDataEntryValue | null, fullName: string, errorRedirectPath: string) {
  if (!(file instanceof File) || file.size === 0) return null;

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) redirectWithError(errorRedirectPath, 'foto_tipe');
  if (file.size > MAX_PROFILE_PHOTO_BYTES) redirectWithError(errorRedirectPath, PROFILE_PHOTO_ERROR);

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeBase = fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 64) || 'anggota';
  const safeName = `profile-photos/${Date.now()}-${safeBase}.${extension}`;
  const blob = await put(safeName, file, { access: 'public' });

  return blob.url;
}

async function createUniqueBranchSlug(baseName: string, fatherId: string) {
  const baseSlug = slugify(baseName) || `cabang-${fatherId.slice(0, 8)}`;
  let slug = baseSlug;
  let counter = 1;

  while (await prisma.branch.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  return slug;
}

async function resolveBranchFromFather(fatherId: string | null) {
  if (!fatherId) return null;

  const father = await prisma.person.findUnique({
    where: { id: fatherId },
    include: { branchesRootOf: true }
  });
  if (!father) return null;

  const existingRootBranch = father.branchesRootOf[0];
  if (existingRootBranch) return existingRootBranch.id;
  if (father.branchId) return father.branchId;

  const branchName = `Cabang ${father.fullName}`;
  const branch = await prisma.branch.create({
    data: {
      name: branchName,
      slug: await createUniqueBranchSlug(branchName, father.id),
      description: `Cabang otomatis berdasarkan ayah: ${father.fullName}`,
      rootPersonId: father.id
    }
  });

  await prisma.person.update({ where: { id: father.id }, data: { branchId: branch.id } });
  return branch.id;
}

async function deriveGeneration(generationInput: FormDataEntryValue | null, fatherId: string | null, motherId: string | null) {
  let generation = intOrNull(generationInput);
  if (generation || (!fatherId && !motherId)) return generation;

  const parents = await prisma.person.findMany({
    where: { id: { in: [fatherId, motherId].filter(Boolean) as string[] } },
    select: { generation: true }
  });
  const parentGenerations = parents.map((parent) => parent.generation).filter((value): value is number => typeof value === 'number');
  if (parentGenerations.length) generation = Math.max(...parentGenerations) + 1;

  return generation;
}

async function upsertParentRelationship(personId: string, parentId: string | null, type: RelationshipType, sourceNote: string | null) {
  const existing = await prisma.relationship.findFirst({
    where: { toPersonId: personId, type }
  });

  if (!parentId) {
    if (existing) await prisma.relationship.delete({ where: { id: existing.id } });
    return;
  }

  if (existing) {
    await prisma.relationship.update({
      where: { id: existing.id },
      data: {
        fromPersonId: parentId,
        sourceNote,
        verificationStatus: 'PENDING_REVIEW'
      }
    });
    return;
  }

  await prisma.relationship.create({
    data: {
      fromPersonId: parentId,
      toPersonId: personId,
      type,
      sourceNote,
      verificationStatus: 'PENDING_REVIEW'
    }
  });
}

function corePersonData(formData: FormData) {
  return {
    fullName: String(formData.get('fullName') || '').trim(),
    nickname: emptyToNull(formData.get('nickname')),
    arabicName: emptyToNull(formData.get('arabicName')),
    gender: safeGender(formData.get('gender')),
    lifeStatus: safeLifeStatus(formData.get('lifeStatus')),
    birthPlace: emptyToNull(formData.get('birthPlace')),
    birthDate: dateOrNull(formData.get('birthDate')),
    deathPlace: emptyToNull(formData.get('deathPlace')),
    deathDate: dateOrNull(formData.get('deathDate')),
    domicile: emptyToNull(formData.get('domicile')),
    phone: emptyToNull(formData.get('phone')),
    occupation: emptyToNull(formData.get('occupation')),
    education: emptyToNull(formData.get('education')),
    biography: emptyToNull(formData.get('biography')),
    sourceNote: emptyToNull(formData.get('sourceNote'))
  };
}

export async function createPersonAction(formData: FormData) {
  const actor = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR']);
  const data = corePersonData(formData);
  if (!data.fullName) redirect('/people/new?error=nama');

  const lineageType = safeLineageType(formData.get('lineageType'));
  const isBaniDescendant = lineageType === 'BANI';
  const fatherId = isBaniDescendant ? emptyToNull(formData.get('fatherId')) : null;
  const motherId = isBaniDescendant ? emptyToNull(formData.get('motherId')) : null;
  const branchId = isBaniDescendant ? await resolveBranchFromFather(fatherId) : null;
  const generation = await deriveGeneration(formData.get('generation'), fatherId, motherId);
  const profilePhotoUrl = await uploadProfilePhoto(formData.get('profilePhoto'), data.fullName, '/people/new');

  const person = await prisma.person.create({
    data: {
      ...data,
      isBaniDescendant,
      externalFatherName: isBaniDescendant ? null : emptyToNull(formData.get('externalFatherName')),
      externalMotherName: isBaniDescendant ? null : emptyToNull(formData.get('externalMotherName')),
      profilePhotoUrl,
      generation,
      branchId,
      verificationStatus: 'PENDING_REVIEW'
    }
  });

  if (profilePhotoUrl) {
    await prisma.document.create({
      data: {
        title: `Foto profil - ${person.fullName}`,
        kind: 'PHOTO',
        url: profilePhotoUrl,
        description: 'Foto profil anggota keluarga',
        personId: person.id
      }
    });
  }

  if (isBaniDescendant) {
    await upsertParentRelationship(person.id, fatherId, 'FATHER', data.sourceNote);
    await upsertParentRelationship(person.id, motherId, 'MOTHER', data.sourceNote);
  }

  const username = await generateUniqueUsername(person.fullName);
  const initialPassword = generateInitialPassword();
  const passwordHash = await bcrypt.hash(initialPassword, 12);
  const memberUser = await prisma.user.create({
    data: {
      email: localEmailFromUsername(username),
      username,
      name: person.fullName,
      passwordHash,
      role: 'MEMBER',
      branchId,
      personId: person.id,
      isActive: true
    }
  });

  await prisma.auditLog.create({
    data: {
      actorId: actor.id,
      action: 'CREATE',
      entity: 'Person',
      entityId: person.id,
      after: { fullName: person.fullName, memberUserId: memberUser.id, username }
    }
  });

  revalidatePath('/people');
  revalidatePath('/tree');
  revalidatePath('/users');
  redirect(`/people/${person.id}?createdUser=${encodeURIComponent(username)}&createdPassword=${encodeURIComponent(initialPassword)}`);
}

export async function updatePersonAction(formData: FormData) {
  const actor = await requireUser();
  const personId = String(formData.get('personId') || '');
  if (!personId) redirect('/people');
  if (!canManagePeople(actor.role) && actor.personId !== personId) redirect(`/people/${personId}`);

  const existing = await prisma.person.findUnique({ where: { id: personId }, select: { id: true, fullName: true, verificationStatus: true } });
  if (!existing) redirect('/people');

  const data = corePersonData(formData);
  if (!data.fullName) redirect(`/people/${personId}?error=nama`);

  const lineageType = safeLineageType(formData.get('lineageType'));
  const isBaniDescendant = lineageType === 'BANI';
  const fatherId = isBaniDescendant ? emptyToNull(formData.get('fatherId')) : null;
  const motherId = isBaniDescendant ? emptyToNull(formData.get('motherId')) : null;
  const branchId = isBaniDescendant ? await resolveBranchFromFather(fatherId) : null;
  const generation = await deriveGeneration(formData.get('generation'), fatherId, motherId);

  await prisma.person.update({
    where: { id: personId },
    data: {
      ...data,
      isBaniDescendant,
      externalFatherName: isBaniDescendant ? null : emptyToNull(formData.get('externalFatherName')),
      externalMotherName: isBaniDescendant ? null : emptyToNull(formData.get('externalMotherName')),
      generation,
      branchId,
      verificationStatus: canManagePeople(actor.role) ? existing.verificationStatus : 'PENDING_REVIEW'
    }
  });

  if (isBaniDescendant) {
    await upsertParentRelationship(personId, fatherId, 'FATHER', data.sourceNote);
    await upsertParentRelationship(personId, motherId, 'MOTHER', data.sourceNote);
  } else {
    await upsertParentRelationship(personId, null, 'FATHER', data.sourceNote);
    await upsertParentRelationship(personId, null, 'MOTHER', data.sourceNote);
  }

  await prisma.user.updateMany({
    where: { personId },
    data: { name: data.fullName, branchId }
  });

  await prisma.auditLog.create({
    data: {
      actorId: actor.id,
      action: 'UPDATE',
      entity: 'Person',
      entityId: personId,
      before: { fullName: existing.fullName },
      after: { fullName: data.fullName, editedBySelf: actor.personId === personId }
    }
  });

  revalidatePath(`/people/${personId}`);
  revalidatePath('/people');
  revalidatePath('/tree');
  revalidatePath('/users');
  redirect(`/people/${personId}?updated=1`);
}

export async function verifyPersonAction(formData: FormData) {
  const actor = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN', 'VERIFIER']);
  const personId = String(formData.get('personId') || '');
  if (!personId) redirect('/people');

  await prisma.person.update({
    where: { id: personId },
    data: { verificationStatus: 'VERIFIED' }
  });
  await prisma.auditLog.create({
    data: { actorId: actor.id, action: 'VERIFY', entity: 'Person', entityId: personId }
  });

  revalidatePath(`/people/${personId}`);
  revalidatePath('/people');
  redirect(`/people/${personId}`);
}

export async function updatePersonPhotoAction(formData: FormData) {
  const actor = await requireUser();
  const personId = String(formData.get('personId') || '');
  if (!personId) redirect('/people');
  if (!canManagePeople(actor.role) && actor.personId !== personId) redirect(`/people/${personId}`);

  const person = await prisma.person.findUnique({ where: { id: personId }, select: { id: true, fullName: true } });
  if (!person) redirect('/people');

  const profilePhotoUrl = await uploadProfilePhoto(formData.get('profilePhoto'), person.fullName, `/people/${person.id}`);
  if (!profilePhotoUrl) redirect(`/people/${person.id}`);

  await prisma.person.update({
    where: { id: person.id },
    data: { profilePhotoUrl }
  });

  const doc = await prisma.document.create({
    data: {
      title: `Foto profil - ${person.fullName}`,
      kind: 'PHOTO',
      url: profilePhotoUrl,
      description: 'Foto profil anggota keluarga',
      personId: person.id
    }
  });

  await prisma.auditLog.create({
    data: {
      actorId: actor.id,
      action: 'UPDATE_PHOTO',
      entity: 'Person',
      entityId: person.id,
      after: { profilePhotoUrl, documentId: doc.id, editedBySelf: actor.personId === person.id }
    }
  });

  revalidatePath(`/people/${person.id}`);
  revalidatePath('/people');
  revalidatePath('/documents');
  redirect(`/people/${person.id}`);
}
