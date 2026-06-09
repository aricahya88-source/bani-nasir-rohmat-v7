'use server';

import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { clearSessionCookie, setSessionCookie } from '@/lib/session';

export async function loginAction(formData: FormData) {
  const identifier = String(formData.get('email') || '').toLowerCase().trim();
  const password = String(formData.get('password') || '');

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: identifier },
        { username: identifier }
      ]
    }
  });
  if (!user || !user.isActive) redirect('/login?error=invalid');

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) redirect('/login?error=invalid');

  await setSessionCookie({ userId: user.id, email: user.email, role: user.role });
  await prisma.auditLog.create({
    data: { actorId: user.id, action: 'LOGIN', entity: 'User', entityId: user.id }
  });

  redirect('/dashboard');
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect('/login');
}
