import { GitBranch } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { BranchForm } from '@/components/BranchForm';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { canManageSystem } from '@/lib/roles';

export default async function BranchesPage() {
  const user = await requireUser();
  const branches = await prisma.branch.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { people: true } }, rootPerson: true }
  });

  return (
    <AppShell user={user}>
      <PageHeader
        title="Cabang Keluarga"
        description="Bagi keluarga besar menjadi cabang atau garis keturunan agar data mudah dirawat."
      />
      {canManageSystem(user.role) || user.role === 'BRANCH_ADMIN' ? <BranchForm /> : null}
      <div className="table-card">
        <table>
          <thead><tr><th>Cabang</th><th>Slug</th><th>Leluhur cabang</th><th>Jumlah anggota</th><th>Keterangan</th></tr></thead>
          <tbody>
            {branches.map((branch) => (
              <tr key={branch.id}>
                <td><span className="table-title-icon"><GitBranch size={16} aria-hidden="true" /><strong>{branch.name}</strong></span></td>
                <td>{branch.slug}</td>
                <td>{branch.rootPerson?.fullName || '-'}</td>
                <td>{branch._count.people}</td>
                <td>{branch.description || '-'}</td>
              </tr>
            ))}
            {branches.length === 0 ? <tr><td colSpan={5} className="empty">Belum ada cabang.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
