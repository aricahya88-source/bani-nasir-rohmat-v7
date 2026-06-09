import Link from 'next/link';
import { BookOpenText, FilePlus2, Heart, MoreHorizontal, UsersRound } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { documentVisibilityWhere } from '@/lib/document-access';

const modules = [
  {
    href: '/others/arwah',
    title: 'Data Arwah',
    description: 'Catat keluarga yang sudah wafat, lokasi makam, wilayah, cabang, generasi, dan catatan doa/ziarah.',
    icon: Heart
  },
  {
    href: '/others/readings',
    title: 'Data Bacaan',
    description: 'Simpan bacaan doa, tahlil, yasin, shalawat, dzikir, teks Arab, latin, arti, dan catatan sumber.',
    icon: BookOpenText
  },
  {
    href: '/others/notes',
    title: 'Catatan Lainnya',
    description: 'Ruang fleksibel untuk data tambahan keluarga, misalnya agenda, sejarah, catatan internal, atau modul baru.',
    icon: FilePlus2
  }
];

export default async function OthersPage() {
  const user = await requireUser();
  const visibilityWhere = documentVisibilityWhere(user.role);
  const [memorials, readings, notes, activeReadings] = await Promise.all([
    prisma.memorial.count({ where: visibilityWhere }),
    prisma.readingText.count({ where: visibilityWhere }),
    prisma.otherNote.count({ where: visibilityWhere }),
    prisma.readingText.count({ where: { ...visibilityWhere, isActive: true } })
  ]);

  return (
    <AppShell user={user}>
      <PageHeader
        title="Lain-lain"
        description="Pusat modul tambahan keluarga. Bagian ini disiapkan agar aplikasi mudah diperluas, misalnya untuk data arwah, data bacaan, catatan keluarga, agenda, dan modul lain di kemudian hari."
      />

      <section className="stats-grid others-stats">
        <StatCard label="Data arwah" value={memorials} note="Dapat difilter per generasi/cabang" icon={<Heart size={22} />} />
        <StatCard label="Data bacaan" value={readings} note={`${activeReadings} bacaan aktif`} icon={<BookOpenText size={22} />} />
        <StatCard label="Catatan lainnya" value={notes} note="Ruang data tambahan" icon={<FilePlus2 size={22} />} />
        <StatCard label="Modul aktif" value={modules.length} note="Bisa ditambah bertahap" icon={<MoreHorizontal size={22} />} />
      </section>

      <section className="module-grid">
        {modules.map((module) => {
          const Icon = module.icon;
          return (
            <Link href={module.href} className="module-card" key={module.href}>
              <span className="module-icon" aria-hidden="true"><Icon size={24} /></span>
              <span>
                <strong>{module.title}</strong>
                <small>{module.description}</small>
              </span>
            </Link>
          );
        })}
      </section>

      <section className="card help-card" style={{ marginTop: 18 }}>
        <h2>Catatan pengembangan</h2>
        <p className="help-text">
          Menu ini dibuat sebagai hub. Jika nanti ingin menambah modul baru, cukup buat halaman baru di bawah <code>/others</code>, tambahkan model database bila perlu, lalu tambahkan kartu modul pada halaman ini dan item submenunya tidak perlu masuk ke menu bawah utama.
        </p>
      </section>
    </AppShell>
  );
}
