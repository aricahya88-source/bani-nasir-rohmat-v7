import Link from 'next/link';
import { Download, FileSpreadsheet, FileText, Plus, Search, UserRound } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { formatDate } from '@/lib/format';
import { canManagePeople } from '@/lib/roles';

type SearchParams = {
  q?: string;
  generation?: string;
  wilayah?: string;
  branchId?: string;
};

function appendParam(qs: URLSearchParams, key: string, value?: string) {
  const cleaned = value?.trim();
  if (cleaned) qs.set(key, cleaned);
}

export default async function PeoplePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireUser();
  const params = await searchParams;
  const q = params.q?.trim();
  const wilayah = params.wilayah?.trim();
  const generation = params.generation ? Number.parseInt(params.generation, 10) : undefined;
  const branchId = params.branchId?.trim();

  const [branches, people] = await Promise.all([
    prisma.branch.findMany({ orderBy: { name: 'asc' } }),
    prisma.person.findMany({
      where: {
        isArchived: false,
        ...(q
          ? {
              OR: [
                { fullName: { contains: q, mode: 'insensitive' } },
                { nickname: { contains: q, mode: 'insensitive' } },
                { arabicName: { contains: q, mode: 'insensitive' } },
                { domicile: { contains: q, mode: 'insensitive' } }
              ]
            }
          : {}),
        ...(Number.isFinite(generation) ? { generation } : {}),
        ...(branchId ? { branchId } : {}),
        ...(wilayah ? { domicile: { contains: wilayah, mode: 'insensitive' } } : {})
      },
      orderBy: [{ generation: 'asc' }, { fullName: 'asc' }],
      include: { branch: true },
      take: 500
    })
  ]);

  const qs = new URLSearchParams();
  appendParam(qs, 'q', q);
  appendParam(qs, 'generation', params.generation);
  appendParam(qs, 'wilayah', wilayah);
  appendParam(qs, 'branchId', branchId);
  const suffix = qs.toString() ? `?${qs.toString()}` : '';

  return (
    <AppShell user={user}>
      <PageHeader
        title="Data Anggota"
        description="Daftar anggota keluarga dengan pencarian lanjutan berdasarkan nama, generasi, wilayah/domisili, dan cabang keluarga."
        action={canManagePeople(user.role) ? <Link className="button primary" href="/people/new"><Plus size={17} />Tambah anggota</Link> : null}
      />
      <form className="card search-card advanced-search" style={{ marginBottom: 18 }}>
        <label>
          Cari anggota
          <span className="input-with-icon">
            <Search size={18} aria-hidden="true" />
            <input name="q" defaultValue={q || ''} placeholder="Nama, panggilan, ejaan lain, domisili" />
          </span>
        </label>
        <div className="three-col">
          <label>
            Generasi
            <input name="generation" type="number" min="1" defaultValue={params.generation || ''} placeholder="Contoh: 3" />
          </label>
          <label>
            Wilayah / domisili
            <input name="wilayah" defaultValue={wilayah || ''} placeholder="Kota/kabupaten/provinsi" />
          </label>
          <label>
            Cabang
            <select name="branchId" defaultValue={branchId || ''}>
              <option value="">Semua cabang</option>
              {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
            </select>
          </label>
        </div>
        <div className="button-row">
          <button className="button primary" type="submit"><Search size={17} />Terapkan filter</button>
          <Link className="button" href="/people">Reset</Link>
          <span className="export-actions" aria-label="Ekspor data">
            <Download size={17} aria-hidden="true" />
            <a className="button" href={`/api/exports/people/pdf${suffix}`} target="_blank" rel="noreferrer"><FileText size={16} />PDF</a>
            <a className="button" href={`/api/exports/people/excel${suffix}`} target="_blank" rel="noreferrer"><FileSpreadsheet size={16} />Excel</a>
          </span>
        </div>
      </form>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Generasi</th>
              <th>Cabang</th>
              <th>Domisili</th>
              <th>Status</th>
              <th>Dibuat</th>
            </tr>
          </thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.id}>
                <td>
                  <div className="person-name-cell">
                    <span className="avatar" aria-hidden="true">
                      {person.profilePhotoUrl ? <img src={person.profilePhotoUrl} alt="" /> : <UserRound size={20} />}
                    </span>
                    <span>
                      <Link href={`/people/${person.id}`}><strong>{person.fullName}</strong></Link><br />
                      <small>{person.nickname || person.arabicName || ''}</small>
                    </span>
                  </div>
                </td>
                <td>{person.generation ? `Generasi ${person.generation}` : '-'}</td>
                <td>{person.branch?.name || '-'}</td>
                <td>{person.domicile || '-'}</td>
                <td><StatusBadge status={person.verificationStatus} /></td>
                <td>{formatDate(person.createdAt)}</td>
              </tr>
            ))}
            {people.length === 0 ? <tr><td colSpan={6} className="empty">Belum ada data yang sesuai.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
