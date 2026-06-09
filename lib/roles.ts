import type { Role } from '@prisma/client';

export const roleLabels: Record<Role, string> = {
  SUPER_ADMIN: 'Super Admin',
  BRANCH_ADMIN: 'Admin Cabang',
  EDITOR: 'Editor',
  VERIFIER: 'Verifikator',
  MEMBER: 'Anggota'
};

const rank: Record<Role, number> = {
  SUPER_ADMIN: 5,
  BRANCH_ADMIN: 4,
  VERIFIER: 3,
  EDITOR: 2,
  MEMBER: 1
};

export function canManagePeople(role: Role) {
  return rank[role] >= rank.EDITOR;
}

export function canVerify(role: Role) {
  return role === 'SUPER_ADMIN' || role === 'VERIFIER' || role === 'BRANCH_ADMIN';
}

export function canManageSystem(role: Role) {
  return role === 'SUPER_ADMIN';
}
