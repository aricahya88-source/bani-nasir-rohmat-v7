import Link from 'next/link';
import { FilePlus2, Search } from 'lucide-react';
import type { OtherNoteCategory } from '@prisma/client';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { canManagePeople } from '@/lib/roles';
import { formatDate } from '@/lib/format';
import { documentVisibilityLabels, documentVisibilityWhere } from '@/lib/document-access';
import { otherNoteCategoryLabels } from '@/lib/others';
import { createOtherNoteAction } from '@/app/actions/others';

type SearchParams = {
  q?: string;
  category?: string;
  branchId?: string;
};

const categories = Object.entries(otherNoteCategoryLabels) as [OtherNoteCategory, string][];
const validCategories = new Set(categories.map(([value]) => value));

export default async function OtherNotesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireUser();
  const params = await searchParams;
  const q = params.q?.trim();
  const category = validCategories.has(params.category as OtherNoteCategory) ? (params.category as OtherNoteCategory) : undefined;
  const branchId = params.branchId?.trim();
  const visibilityWhere = documentVisibilityWhere(user.role);

  const [branches, notes] = await Promise.all([
    prisma.branch.findMany({ orderBy: { name: 'asc' } }),
    prisma.otherNote.findMany({
      where: {
        ...visibilityWhere,
        ...(category ? { category } : {}),
        ...(branchId ? { branchId } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { content: { contains: q, mode: 'insensitive' } }
              ]
            }
          : {})
      },
      include: { branch: true },
      orderBy: { createdAt: 'desc' },
      take: 300
    })
  ]);

  return (
    <AppShell user={user}>
      <PageHeader
        title="Catatan Lainnya"
        description="Ruang fleksibel untuk data tambahan keluarga, seperti agenda, sejarah keluarga, catatan internal, atau modul awal sebelum dibuatkan halaman khusus."
        action={<Link className="button" href="/others">Kembali</Link>}
      />

      {canManagePeople(user.role) ? (
        <form className="card form-section" action={createOtherNoteAction} style={{ marginBottom: 18 }}>
          <h2><FilePlus2 size={21} aria-hidden="true" />Tambah catatan</h2>
          <div className="three-col">
            <label>
              Judul
              <input name="title" required placeholder="Contoh: Agenda haul keluarga" />
            </label>
            <label>
              Kategori
              <select name="category" defaultValue="UMUM">
                {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label>
              Cabang
              <select name="branchId" defaultValue="">
                <option value="">Umum / semua cabang</option>
                {branches.map((branch) => <option value={branch.id} key={branch.id}>{branch.name}</option>)}
              </select>
            </label>
          </div>
          <label>
            Isi catatan
            <textarea name="content" required rows={5} />
          </label>
          <label>
            Level akses
            <select name="visibility" defaultValue="MEMBERS">
              <option value="MEMBERS">Semua anggota login</option>
              <option value="ADMIN_ONLY">Admin cabang & super admin</option>
              <option value="SUPER_ADMIN_ONLY">Super admin saja</option>
            </select>
          </label>
          <button className="button primary" type="submit">Simpan catatan</button>
        </form>
      ) : null}

      <form className="card search-card advanced-search" style={{ marginBottom: 18 }}>
        <label>
          Cari catatan
          <span className="input-with-icon">
            <Search size={18} aria-hidden="true" />
            <input name="q" defaultValue={q || ''} placeholder="Judul atau isi catatan" />
          </span>
        </label>
        <div className="three-col">
          <label>
            Kategori
            <select name="category" defaultValue={category || ''}>
              <option value="">Semua kategori</option>
              {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label>
            Cabang
            <select name="branchId" defaultValue={branchId || ''}>
              <option value="">Semua cabang</option>
              {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
            </select>
          </label>
          <div className="button-row" style={{ alignItems: 'end' }}>
            <button className="button primary" type="submit"><Search size={17} />Terapkan filter</button>
            <Link className="button" href="/others/notes">Reset</Link>
          </div>
        </div>
      </form>

      <div className="table-card">
        <table>
          <thead><tr><th>Judul</th><th>Kategori</th><th>Cabang</th><th>Akses</th><th>Dibuat</th></tr></thead>
          <tbody>
            {notes.map((note) => (
              <tr key={note.id}>
                <td><strong>{note.title}</strong><br /><small>{note.content}</small></td>
                <td>{otherNoteCategoryLabels[note.category]}</td>
                <td>{note.branch?.name || 'Umum'}</td>
                <td>{documentVisibilityLabels[note.visibility]}</td>
                <td>{formatDate(note.createdAt)}</td>
              </tr>
            ))}
            {notes.length === 0 ? <tr><td colSpan={5} className="empty">Belum ada catatan yang dapat Anda akses.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
