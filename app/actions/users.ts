'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import type { Role } from '@prisma/client';
import { prisma } from '@/lib/db';
import { emptyToNull } from '@/lib/format';
import { generateUniqueUsername } from '@/lib/member-credentials';
import { requireAnyRole } from '@/lib/session';
import { buildInviteUrl, generateInviteToken, hashInviteToken } from '@/lib/invites';

const roles: Role[] = ['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR', 'VERIFIER', 'MEMBER'];

function safeRole(value: FormDataEntryValue | null): Role {
  const role = String(value || 'MEMBER') as Role;
  return roles.includes(role) ? role : 'MEMBER';
}

function normalizedEmail(value: FormDataEntryValue | null) {
  return String(value || '').toLowerCase().trim();
}

function normalizedUsername(value: FormDataEntryValue | null) {
  return String(value || '').toLowerCase().trim().replace(/[^a-z0-9._-]+/g, '.').replace(/^\.+|\.+$/g, '');
}

export async function createUserAction(formData: FormData) {
  const actor = await requireAnyRole(['SUPER_ADMIN']);
  const email = normalizedEmail(formData.get('email'));
  const name = String(formData.get('name') || '').trim();
  const password = String(formData.get('password') || '');
  if (!email || !name || password.length < 8) redirect('/users?error=user-form');

  const username = normalizedUsername(formData.get('username')) || await generateUniqueUsername(name);
  const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
  if (existing) redirect('/users?error=email-exists');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: {
      email,
      username,
      name,
      passwordHash,
      role: safeRole(formData.get('role')),
      branchId: emptyToNull(formData.get('branchId')),
      isActive: formData.get('isActive') === 'on'
    }
  });

  await prisma.auditLog.create({
    data: { actorId: actor.id, action: 'CREATE_USER', entity: 'User', entityId: user.id, after: { email, username, role: user.role } }
  });

  revalidatePath('/users');
  redirect('/users?created=1');
}

export async function updateUserAction(formData: FormData) {
  const actor = await requireAnyRole(['SUPER_ADMIN']);
  const userId = String(formData.get('userId') || '');
  if (!userId) redirect('/users?error=user');

  await prisma.user.update({
    where: { id: userId },
    data: {
      username: normalizedUsername(formData.get('username')) || undefined,
      name: String(formData.get('name') || '').trim(),
      role: safeRole(formData.get('role')),
      branchId: emptyToNull(formData.get('branchId')),
      isActive: formData.get('isActive') === 'on'
    }
  });

  await prisma.auditLog.create({
    data: { actorId: actor.id, action: 'UPDATE_USER', entity: 'User', entityId: userId }
  });

  revalidatePath('/users');
}

export async function resetPasswordAction(formData: FormData) {
  const actor = await requireAnyRole(['SUPER_ADMIN']);
  const userId = String(formData.get('userId') || '');
  const password = String(formData.get('password') || '');
  if (!userId || password.length < 8) redirect('/users?error=password');

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });

  await prisma.auditLog.create({
    data: { actorId: actor.id, action: 'RESET_PASSWORD', entity: 'User', entityId: userId }
  });

  revalidatePath('/users');
  redirect('/users?reset=1');
}

export async function createInviteAction(formData: FormData) {
  const actor = await requireAnyRole(['SUPER_ADMIN']);
  const email = normalizedEmail(formData.get('email'));
  if (!email) redirect('/users?error=invite-email');

  const token = generateInviteToken();
  const invite = await prisma.userInvite.create({
    data: {
      email,
      name: emptyToNull(formData.get('name')),
      role: safeRole(formData.get('role')),
      branchId: emptyToNull(formData.get('branchId')),
      tokenHash: hashInviteToken(token),
      invitedById: actor.id,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14)
    }
  });

  await prisma.auditLog.create({
    data: { actorId: actor.id, action: 'CREATE_INVITE', entity: 'UserInvite', entityId: invite.id, after: { email, role: invite.role } }
  });

  revalidatePath('/users');
  redirect(`/users?invite=${encodeURIComponent(buildInviteUrl(token))}`);
}

export async function revokeInviteAction(formData: FormData) {
  const actor = await requireAnyRole(['SUPER_ADMIN']);
  const inviteId = String(formData.get('inviteId') || '');
  if (!inviteId) redirect('/users');

  await prisma.userInvite.update({ where: { id: inviteId }, data: { status: 'REVOKED' } });
  await prisma.auditLog.create({
    data: { actorId: actor.id, action: 'REVOKE_INVITE', entity: 'UserInvite', entityId: inviteId }
  });
  revalidatePath('/users');
}

export async function acceptInviteAction(formData: FormData) {
  const token = String(formData.get('token') || '');
  const password = String(formData.get('password') || '');
  const nameFromForm = String(formData.get('name') || '').trim();
  if (!token || password.length < 8) redirect(`/invite/${token}?error=password`);

  const invite = await prisma.userInvite.findUnique({ where: { tokenHash: hashInviteToken(token) } });
  if (!invite || invite.status !== 'PENDING' || invite.expiresAt < new Date()) {
    if (invite?.status === 'PENDING') {
      await prisma.userInvite.update({ where: { id: invite.id }, data: { status: 'EXPIRED' } });
    }
    redirect('/login?error=invite');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { email: invite.email },
    update: {
      name: nameFromForm || invite.name || invite.email,
      passwordHash,
      role: invite.role,
      branchId: invite.branchId,
      isActive: true
    },
    create: {
      email: invite.email,
      username: await generateUniqueUsername(nameFromForm || invite.name || invite.email),
      name: nameFromForm || invite.name || invite.email,
      passwordHash,
      role: invite.role,
      branchId: invite.branchId,
      isActive: true
    }
  });

  await prisma.userInvite.update({
    where: { id: invite.id },
    data: { status: 'ACCEPTED', acceptedById: user.id, acceptedAt: new Date() }
  });

  await prisma.auditLog.create({
    data: { actorId: user.id, action: 'ACCEPT_INVITE', entity: 'UserInvite', entityId: invite.id }
  });

  redirect('/login?accepted=1');
}
