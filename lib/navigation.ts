import {
  Archive,
  ClipboardCheck,
  GitBranch,
  LayoutDashboard,
  Network,
  UserCog,
  UsersRound,
  MoreHorizontal
} from 'lucide-react';
import type { Role } from '@prisma/client';

export type NavItem = {
  href: string;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
  roles?: Role[];
};

export const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { href: '/people', label: 'Anggota', shortLabel: 'Anggota', icon: UsersRound },
  { href: '/tree', label: 'Pohon', shortLabel: 'Pohon', icon: Network },
  { href: '/branches', label: 'Cabang', shortLabel: 'Cabang', icon: GitBranch },
  { href: '/requests', label: 'Koreksi', shortLabel: 'Koreksi', icon: ClipboardCheck },
  { href: '/documents', label: 'Arsip', shortLabel: 'Arsip', icon: Archive },
  { href: '/others', label: 'Lain-lain', shortLabel: 'Lain', icon: MoreHorizontal },
  { href: '/users', label: 'User', shortLabel: 'User', icon: UserCog, roles: ['SUPER_ADMIN'] }
];
