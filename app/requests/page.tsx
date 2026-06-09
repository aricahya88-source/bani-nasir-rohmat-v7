import { ClipboardCheck } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { ChangeRequestForm, ReviewRequestForm } from '@/components/RequestForms';
import { StatusBadge } from '@/components/StatusBadge';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { canVerify } from '@/lib/roles';
import { formatDate } from '@/lib/format';

export default async function RequestsPage() {
  const user = await requireUser();
  const [people, requests] = await Promise.all([
    prisma.person.findMany({ where: { isArchived: false }, select: { id: true, fullName: true }, orderBy: { fullName: 'asc' }, take: 500 }),
    prisma.changeRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: { person: true, requestedBy: true, reviewedBy: true },
      take: 100
    })
  ]);

  return (
    <AppShell user={user}>
      <PageHeader
        title="Usulan Koreksi"
        description="Anggota dapat mengirim koreksi. Verifikator menyetujui atau menolak setelah pemeriksaan sumber."
      />
      <ChangeRequestForm people={people} />
      <div className="table-card" style={{ marginTop: 18 }}>
        <table>
          <thead><tr><th>Usulan</th><th>Terkait</th><th>Pengusul</th><th>Status</th><th>Tanggal</th></tr></thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req.id}>
                <td>
                  <span className="table-title-icon"><ClipboardCheck size={16} aria-hidden="true" /><strong>{req.title}</strong></span>
                  <p style={{ margin: '6px 0', color: 'var(--muted)' }}>{req.detail}</p>
                  {req.reviewNote ? <small>Catatan review: {req.reviewNote}</small> : null}
                  {canVerify(user.role) && req.status === 'PENDING' ? <ReviewRequestForm requestId={req.id} /> : null}
                </td>
                <td>{req.person?.fullName || '-'}</td>
                <td>{req.requestedBy.name}</td>
                <td><StatusBadge status={req.status} /></td>
                <td>{formatDate(req.createdAt)}</td>
              </tr>
            ))}
            {requests.length === 0 ? <tr><td colSpan={5} className="empty">Belum ada usulan koreksi.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
