import { Archive, Lock } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { DocumentForm } from '@/components/DocumentForm';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { canManagePeople } from '@/lib/roles';
import { formatDate } from '@/lib/format';
import { documentVisibilityLabels, documentVisibilityWhere } from '@/lib/document-access';

const errorMessages: Record<string, string> = {
  image_100kb: 'Ukuran gambar maksimal 100 KB. Kompres gambar terlebih dahulu, lalu unggah ulang.',
  document_200kb: 'Ukuran dokumen maksimal 200 KB. Kompres atau perkecil file terlebih dahulu.'
};

export default async function DocumentsPage({ searchParams }: { searchParams?: Promise<{ error?: string }> }) {
  const user = await requireUser();
  const params = searchParams ? await searchParams : {};
  const [people, documents] = await Promise.all([
    prisma.person.findMany({ where: { isArchived: false }, select: { id: true, fullName: true }, orderBy: { fullName: 'asc' }, take: 500 }),
    prisma.document.findMany({ where: documentVisibilityWhere(user.role), orderBy: { createdAt: 'desc' }, include: { person: true }, take: 200 })
  ]);

  return (
    <AppShell user={user}>
      <PageHeader
        title="Arsip Keluarga"
        description="Simpan foto, catatan nasab, dokumen keluarga, atau bahan sejarah. Dokumen sensitif dapat dibatasi untuk admin atau super admin saja."
      />
      {params.error && errorMessages[params.error] ? <div className="alert upload-alert">{errorMessages[params.error]}</div> : null}
      {canManagePeople(user.role) ? <DocumentForm people={people} /> : null}
      <div className="table-card" style={{ marginTop: 18 }}>
        <table>
          <thead><tr><th>Judul</th><th>Jenis</th><th>Akses</th><th>Terkait</th><th>Tanggal</th></tr></thead>
          <tbody>
            {documents.map((doc) => (
              <tr key={doc.id}>
                <td>
                  <span className="table-title-icon">
                    {doc.isSensitive ? <Lock size={16} aria-hidden="true" /> : <Archive size={16} aria-hidden="true" />}
                    <a href={`/api/documents/${doc.id}/open`} target="_blank" rel="noreferrer"><strong>{doc.title}</strong></a>
                  </span><br />
                  <small>{doc.description || ''}</small>
                </td>
                <td>{doc.kind}{doc.isSensitive ? <><br /><span className="status status-pending">Sensitif</span></> : null}</td>
                <td>{documentVisibilityLabels[doc.visibility]}</td>
                <td>{doc.person?.fullName || '-'}</td>
                <td>{formatDate(doc.createdAt)}</td>
              </tr>
            ))}
            {documents.length === 0 ? <tr><td colSpan={5} className="empty">Belum ada arsip yang dapat Anda akses.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
