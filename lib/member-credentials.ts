import crypto from 'crypto';
import { prisma } from '@/lib/db';

export function usernameBaseFromName(fullName: string) {
  const base = fullName
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 28);

  return base || 'anggota';
}

export async function generateUniqueUsername(fullName: string) {
  const base = usernameBaseFromName(fullName);
  let username = base;
  let counter = 1;

  while (await prisma.user.findUnique({ where: { username } })) {
    username = `${base}.${String(counter).padStart(3, '0')}`;
    counter += 1;
  }

  return username;
}

export function generateInitialPassword() {
  return `Bani-${crypto.randomBytes(3).toString('hex')}-${crypto.randomBytes(2).toString('hex')}`;
}

export function localEmailFromUsername(username: string) {
  return `${username}@bani.local`;
}
