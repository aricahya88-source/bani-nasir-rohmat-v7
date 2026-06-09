'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { put } from '@vercel/blob';
import type { DocumentKind, DocumentVisibility } from '@prisma/client';
import { prisma } from '@/lib/db';
import { emptyToNull } from '@/lib/format';
import { requireAnyRole } from '@/lib/session';

const MAX_IMAGE_UPLOAD_BYTES = 100 * 1024;
const MAX_DOCUMENT_UPLOAD_BYTES = 200 * 1024;

export async function uploadDocumentAction(formData: FormData) {
  const user = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR']);
  const file = formData.get('file');
  const title = String(formData.get('title') || '').trim();
  const kind = String(formData.get('kind') || 'OTHER') as DocumentKind;

  if (!title || !(file instanceof File) || file.size === 0) return;

  const isImage = kind === 'PHOTO' || file.type.startsWith('image/');
  const maxSize = isImage ? MAX_IMAGE_UPLOAD_BYTES : MAX_DOCUMENT_UPLOAD_BYTES;
  if (file.size > maxSize) {
    redirect(`/documents?error=${isImage ? 'image_100kb' : 'document_200kb'}`);
  }

  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]+/g, '-')}`;
  const blob = await put(safeName, file, { access: 'public' });

  const doc = await prisma.document.create({
    data: {
      title,
      kind,
      url: blob.url,
      description: emptyToNull(formData.get('description')),
      isSensitive: formData.get('isSensitive') === 'on',
      visibility: String(formData.get('visibility') || 'MEMBERS') as DocumentVisibility,
      personId: emptyToNull(formData.get('personId'))
    }
  });

  await prisma.auditLog.create({
    data: { actorId: user.id, action: 'UPLOAD', entity: 'Document', entityId: doc.id, after: { title, url: blob.url } }
  });

  revalidatePath('/documents');
}
