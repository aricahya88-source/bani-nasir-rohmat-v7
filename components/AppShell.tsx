import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { logoutAction } from '@/app/actions/auth';
import type { Role } from '@prisma/client';
import { roleLabels } from '@/lib/roles';
import { BottomNav } from '@/components/BottomNav';
import { ThemeToggle } from '@/components/ThemeToggle';

export function AppShell({
  children,
  user
}: {
  children: React.ReactNode;
  user: { name: string; email: string; role: Role };
}) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link href="/dashboard" className="brand app-brand">
          <span className="brand-mark brand-mark-text" aria-hidden="true">NR</span>
          <span>
            <strong>Bani Nasir & Rohmat</strong>
            <small>Arsip keluarga</small>
          </span>
        </Link>

        <div className="topbar-user">
          <div className="topbar-user-text">
            <strong>{user.name}</strong>
            <small>{roleLabels[user.role]}</small>
          </div>
          <ThemeToggle />
          <form action={logoutAction}>
            <button className="button topbar-logout" type="submit" aria-label="Keluar">
              <LogOut size={17} strokeWidth={2.2} aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </form>
        </div>
      </header>

      <main className="main-content">{children}</main>
      <BottomNav role={user.role} />
    </div>
  );
}
