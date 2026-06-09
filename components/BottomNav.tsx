'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus } from 'lucide-react';
import type { Role } from '@prisma/client';
import { navItems } from '@/lib/navigation';

const canAddRoles: Role[] = ['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR'];

export function BottomNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const items = navItems.filter((item) => !item.roles || item.roles.includes(role));
  const midpoint = Math.ceil(items.length / 2);
  const leftItems = items.slice(0, midpoint);
  const rightItems = items.slice(midpoint);
  const canAdd = canAddRoles.includes(role);

  const renderItem = (item: (typeof navItems)[number]) => {
    const Icon = item.icon;
    const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));

    return (
      <Link key={item.href} href={item.href} className={isActive ? 'active' : undefined} aria-current={isActive ? 'page' : undefined}>
        <Icon size={20} strokeWidth={2.25} aria-hidden="true" />
        <span>{item.shortLabel || item.label}</span>
      </Link>
    );
  };

  return (
    <nav className="bottom-nav" aria-label="Navigasi utama bawah">
      <div className="bottom-nav-inner">
        {leftItems.map(renderItem)}
        {canAdd ? (
          <Link className="bottom-add" href="/people/new" aria-label="Tambah anggota keluarga">
            <Plus size={30} strokeWidth={2.5} aria-hidden="true" />
          </Link>
        ) : (
          <span className="bottom-add bottom-add-disabled" aria-hidden="true">
            <Plus size={30} strokeWidth={2.5} />
          </span>
        )}
        {rightItems.map(renderItem)}
      </div>
    </nav>
  );
}
