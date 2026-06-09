import { Archive, ClipboardCheck, GitBranch, UsersRound } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { formatDate } from '@/lib/format';

export default async function DashboardPage() {
  const user = await requireUser();
  const [people, branches, documents, requests, recentPeople] = await Promise.all([
    prisma.person.count({ where: { isArchived: false } }),
    prisma.branch.count(),
    prisma.document.count(),
    prisma.changeRequest.count({ where: { status: 'PENDING' } }),
    prisma.person.findMany({
      where: { isArchived: false },
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: { branch: true }
    })
  ]);

  return (
    <AppShell user={user}>
      <PageHeader
        title="Dashboard"
        description="Ringkasan awal pencatatan keluarga, cabang bani, arsip, dan usulan koreksi."
      />
      <section className="stats-grid">
        <StatCard label="Anggota" value={people} note="Data belum diarsipkan" icon={<UsersRound size={22} />} />
        <StatCard label="Cabang" value={branches} note="Garis atau wilayah keluarga" icon={<GitBranch size={22} />} />
        <StatCard label="Arsip" value={documents} note="Foto dan dokumen" icon={<Archive size={22} />} />
        <StatCard label="Koreksi pending" value={requests} note="Menunggu verifikasi" icon={<ClipboardCheck size={22} />} />
      </section>

      <section className="card highlight-card">
        <div className="section-title-row">
          <div>
            <h2>Data terbaru</h2>
            <p>Enam data anggota terakhir yang masuk ke sistem.</p>
          </div>
        </div>
        <div className="table-card table-card-inner">
          <table>
            <thead>
              <tr>
                <th>Nama</th>
                <th>Cabang</th>
                <th>Status</th>
                <th>Dibuat</th>
              </tr>
            </thead>
            <tbody>
              {recentPeople.map((person) => (
                <tr key={person.id}>
                  <td>{person.fullName}</td>
                  <td>{person.branch?.name || '-'}</td>
                  <td><StatusBadge status={person.verificationStatus} /></td>
                  <td>{formatDate(person.createdAt)}</td>
                </tr>
              ))}
              {recentPeople.length === 0 ? (
                <tr><td colSpan={4} className="empty">Belum ada data anggota.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
