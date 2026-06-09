'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { emptyToNull, slugify } from '@/lib/format';
import { requireAnyRole } from '@/lib/session';

export async function createBranchAction(formData: FormData) {
  const user = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN']);
  const name = String(formData.get('name') || '').trim();
  if (!name) return;

  let slug = slugify(name);
  if (!slug) slug = `cabang-${Date.now()}`;

  const existing = await prisma.branch.findUnique({ where: { slug } });
  if (existing) slug = `${slug}-${Date.now()}`;

  const branch = await prisma.branch.create({
    data: { name, slug, description: emptyToNull(formData.get('description')) }
  });

  await prisma.auditLog.create({
    data: { actorId: user.id, action: 'CREATE', entity: 'Branch', entityId: branch.id, after: { name } }
  });

  revalidatePath('/branches');
  revalidatePath('/people/new');
}
