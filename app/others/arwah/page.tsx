import Link from 'next/link';
import { Heart, Search } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { canManagePeople } from '@/lib/roles';
import { formatDate } from '@/lib/format';
import { documentVisibilityLabels, documentVisibilityWhere } from '@/lib/document-access';
import { createMemorialAction } from '@/app/actions/others';

type SearchParams = {
  q?: string;
  generation?: string;
  region?: string;
  branchId?: string;
};

export default async function MemorialPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireUser();
  const params = await searchParams;
  const q = params.q?.trim();
  const region = params.region?.trim();
  const generation = params.generation ? Number.parseInt(params.generation, 10) : undefined;
  const branchId = params.branchId?.trim();
  const visibilityWhere = documentVisibilityWhere(user.role);

  const [branches, people, memorials] = await Promise.all([
    prisma.branch.findMany({ orderBy: { name: 'asc' } }),
    prisma.person.findMany({ where: { isArchived: false }, select: { id: true, fullName: true, generation: true }, orderBy: { fullName: 'asc' }, take: 700 }),
    prisma.memorial.findMany({
      where: {
        ...visibilityWhere,
        ...(q
          ? {
              OR: [
                { deceasedName: { contains: q, mode: 'insensitive' } },
                { graveLocation: { contains: q, mode: 'insensitive' } },
                { deathPlace: { contains: q, mode: 'insensitive' } },
                { region: { contains: q, mode: 'insensitive' } },
                { notes: { contains: q, mode: 'insensitive' } }
              ]
            }
          : {}),
        ...(Number.isFinite(generation) ? { generation } : {}),
        ...(branchId ? { branchId } : {}),
        ...(region ? { region: { contains: region, mode: 'insensitive' } } : {})
      },
      include: { person: true, branch: true },
      orderBy: [{ generation: 'asc' }, { deceasedName: 'asc' }],
      take: 500
    })
  ]);

  return (
    <AppShell user={user}>
      <PageHeader
        title="Data Arwah"
        description="Data keluarga yang sudah wafat, termasuk generasi, cabang, wilayah, lokasi makam, dan catatan doa atau ziarah. Data sensitif tetap dapat dibatasi aksesnya."
        action={<Link className="button" href="/others">Kembali</Link>}
      />

      {canManagePeople(user.role) ? (
        <form className="card form-section" action={createMemorialAction} style={{ marginBottom: 18 }}>
          <h2><Heart size={21} aria-hidden="true" />Tambah data arwah</h2>
          <div className="three-col">
            <label>
              Nama almarhum/almarhumah
              <input name="deceasedName" required placeholder="Nama lengkap" />
            </label>
            <label>
              Tautkan ke anggota
              <select name="personId" defaultValue="">
                <option value="">Tidak ditautkan</option>
                {people.map((person) => (
                  <option value={person.id} key={person.id}>{person.fullName}{person.generation ? ` — Gen. ${person.generation}` : ''}</option>
                ))}
              </select>
            </label>
            <label>
              Cabang
              <select name="branchId" defaultValue="">
                <option value="">Belum ditentukan</option>
                {branches.map((branch) => <option value={branch.id} key={branch.id}>{branch.name}</option>)}
              </select>
            </label>
          </div>
          <div className="three-col">
            <label>
              Generasi
              <input name="generation" type="number" min="1" placeholder="Contoh: 4" />
            </label>
            <label>
              Tanggal wafat
              <input name="deathDate" type="date" />
            </label>
            <label>
              Tempat wafat
              <input name="deathPlace" placeholder="Kota/kabupaten" />
            </label>
          </div>
          <div className="three-col">
            <label>
              Wilayah
              <input name="region" placeholder="Contoh: Bangkalan, Surabaya, Gresik" />
            </label>
            <label>
              Lokasi makam
              <input name="graveLocation" placeholder="Nama makam/alamat" />
            </label>
            <label>
              Level akses
              <select name="visibility" defaultValue="MEMBERS">
                <option value="MEMBERS">Semua anggota login</option>
                <option value="ADMIN_ONLY">Admin cabang & super admin</option>
                <option value="SUPER_ADMIN_ONLY">Super admin saja</option>
              </select>
            </label>
          </div>
          <label>
            Catatan bacaan/doa
            <textarea name="prayerNote" rows={3} placeholder="Contoh: dibacakan saat haul keluarga, tahlil malam Jumat, atau catatan khusus." />
          </label>
          <label>
            Catatan tambahan
            <textarea name="notes" rows={3} />
          </label>
          <button className="button primary" type="submit">Simpan data arwah</button>
        </form>
      ) : null}

      <form className="card search-card advanced-search" style={{ marginBottom: 18 }}>
        <label>
          Cari data arwah
          <span className="input-with-icon">
            <Search size={18} aria-hidden="true" />
            <input name="q" defaultValue={q || ''} placeholder="Nama, makam, wilayah, tempat wafat, catatan" />
          </span>
        </label>
        <div className="three-col">
          <label>
            Generasi
            <input name="generation" type="number" min="1" defaultValue={params.generation || ''} placeholder="Contoh: 3" />
          </label>
          <label>
            Wilayah
            <input name="region" defaultValue={region || ''} placeholder="Kota/kabupaten/provinsi" />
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
          <Link className="button" href="/others/arwah">Reset</Link>
        </div>
      </form>

      <div className="table-card">
        <table>
          <thead>
            <tr><th>Nama</th><th>Generasi</th><th>Cabang</th><th>Wilayah/Makam</th><th>Wafat</th><th>Akses</th><th>Catatan</th></tr>
          </thead>
          <tbody>
            {memorials.map((item) => (
              <tr key={item.id}>
                <td><strong>{item.deceasedName}</strong><br /><small>{item.person ? `Tertaut: ${item.person.fullName}` : 'Data mandiri'}</small></td>
                <td>{item.generation ? `Generasi ${item.generation}` : '-'}</td>
                <td>{item.branch?.name || '-'}</td>
                <td>{item.region || '-'}<br /><small>{item.graveLocation || ''}</small></td>
                <td>{formatDate(item.deathDate)}<br /><small>{item.deathPlace || ''}</small></td>
                <td>{documentVisibilityLabels[item.visibility]}</td>
                <td>{item.prayerNote || item.notes || '-'}</td>
              </tr>
            ))}
            {memorials.length === 0 ? <tr><td colSpan={7} className="empty">Belum ada data arwah yang dapat Anda akses.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
