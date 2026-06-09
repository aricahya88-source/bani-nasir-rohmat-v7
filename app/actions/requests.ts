'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { emptyToNull } from '@/lib/format';
import { requireAnyRole, requireUser } from '@/lib/session';

export async function createChangeRequestAction(formData: FormData) {
  const user = await requireUser();
  const title = String(formData.get('title') || '').trim();
  const detail = String(formData.get('detail') || '').trim();
  if (!title || !detail) return;

  await prisma.changeRequest.create({
    data: {
      title,
      detail,
      personId: emptyToNull(formData.get('personId')),
      requestedById: user.id
    }
  });

  revalidatePath('/requests');
}

export async function reviewChangeRequestAction(formData: FormData) {
  const user = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN', 'VERIFIER']);
  const requestId = String(formData.get('requestId') || '');
  const decision = String(formData.get('decision') || '');
  if (!requestId || !['APPROVED', 'REJECTED'].includes(decision)) return;

  await prisma.changeRequest.update({
    where: { id: requestId },
    data: {
      status: decision as 'APPROVED' | 'REJECTED',
      reviewedById: user.id,
      reviewNote: emptyToNull(formData.get('reviewNote'))
    }
  });

  await prisma.auditLog.create({
    data: { actorId: user.id, action: decision, entity: 'ChangeRequest', entityId: requestId }
  });

  revalidatePath('/requests');
}
