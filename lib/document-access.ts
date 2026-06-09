import type { DocumentVisibility, Role } from '@prisma/client';

const roleRank: Record<Role, number> = {
  SUPER_ADMIN: 5,
  BRANCH_ADMIN: 4,
  VERIFIER: 3,
  EDITOR: 2,
  MEMBER: 1
};

export function canViewDocument(role: Role, visibility: DocumentVisibility) {
  if (visibility === 'MEMBERS') return roleRank[role] >= roleRank.MEMBER;
  if (visibility === 'ADMIN_ONLY') return role === 'SUPER_ADMIN' || role === 'BRANCH_ADMIN';
  if (visibility === 'SUPER_ADMIN_ONLY') return role === 'SUPER_ADMIN';
  return false;
}

export function documentVisibilityWhere(role: Role) {
  if (role === 'SUPER_ADMIN') return {};
  if (role === 'BRANCH_ADMIN') return { visibility: { in: ['MEMBERS', 'ADMIN_ONLY'] as DocumentVisibility[] } };
  return { visibility: 'MEMBERS' as DocumentVisibility };
}

export const documentVisibilityLabels: Record<DocumentVisibility, string> = {
  MEMBERS: 'Semua anggota login',
  ADMIN_ONLY: 'Admin cabang & super admin',
  SUPER_ADMIN_ONLY: 'Super admin saja'
};
