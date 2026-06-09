import type { VerificationStatus, ChangeRequestStatus } from '@prisma/client';

const labels: Record<string, string> = {
  DRAFT: 'Draft',
  PENDING_REVIEW: 'Menunggu',
  VERIFIED: 'Terverifikasi',
  REJECTED: 'Ditolak',
  NEEDS_REVISION: 'Perlu revisi',
  PENDING: 'Menunggu',
  APPROVED: 'Disetujui'
};

export function StatusBadge({ status }: { status: VerificationStatus | ChangeRequestStatus }) {
  return <span className={`status status-${String(status).toLowerCase()}`}>{labels[status]}</span>;
}
