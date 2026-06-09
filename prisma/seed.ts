import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@bani.local';
  const password = process.env.SEED_ADMIN_PASSWORD || 'admin12345';
  const name = process.env.SEED_ADMIN_NAME || 'Admin Pusat';

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: { username: 'admin', name, role: 'SUPER_ADMIN', isActive: true },
    create: { email, username: 'admin', name, passwordHash, role: 'SUPER_ADMIN' }
  });

  await prisma.branch.upsert({
    where: { slug: 'pusat' },
    update: {},
    create: { name: 'Cabang Pusat', slug: 'pusat', description: 'Cabang awal untuk data keluarga.' }
  });

  console.log(`Admin siap: ${user.email}`);
  console.log('Ganti password default setelah produksi.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
