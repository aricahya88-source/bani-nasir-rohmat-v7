import Link from 'next/link';
import { BookOpenText, Search } from 'lucide-react';
import type { ReadingCategory } from '@prisma/client';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { canManagePeople } from '@/lib/roles';
import { formatDate } from '@/lib/format';
import { documentVisibilityLabels, documentVisibilityWhere } from '@/lib/document-access';
import { readingCategoryLabels } from '@/lib/others';
import { createReadingAction } from '@/app/actions/others';

type SearchParams = {
  q?: string;
  category?: string;
};

const categories = Object.entries(readingCategoryLabels) as [ReadingCategory, string][];
const validCategories = new Set(categories.map(([value]) => value));

export default async function ReadingsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireUser();
  const params = await searchParams;
  const q = params.q?.trim();
  const category = validCategories.has(params.category as ReadingCategory) ? (params.category as ReadingCategory) : undefined;
  const visibilityWhere = documentVisibilityWhere(user.role);

  const readings = await prisma.readingText.findMany({
    where: {
      ...visibilityWhere,
      ...(category ? { category } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { latinText: { contains: q, mode: 'insensitive' } },
              { translation: { contains: q, mode: 'insensitive' } },
              { sourceNote: { contains: q, mode: 'insensitive' } },
              { notes: { contains: q, mode: 'insensitive' } }
            ]
          }
        : {})
    },
    orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
    take: 300
  });

  return (
    <AppShell user={user}>
      <PageHeader
        title="Data Bacaan"
        description="Kumpulan bacaan keluarga seperti doa, tahlil, yasin, shalawat, dzikir, teks Arab, latin, arti, dan catatan sumber."
        action={<Link className="button" href="/others">Kembali</Link>}
      />

      {canManagePeople(user.role) ? (
        <form className="card form-section" action={createReadingAction} style={{ marginBottom: 18 }}>
          <h2><BookOpenText size={21} aria-hidden="true" />Tambah bacaan</h2>
          <div className="three-col">
            <label>
              Judul bacaan
              <input name="title" required placeholder="Contoh: Doa untuk orang tua" />
            </label>
            <label>
              Kategori
              <select name="category" defaultValue="DOA">
                {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label>
              Urutan tampil
              <input name="sortOrder" type="number" defaultValue="0" />
            </label>
          </div>
          <label>
            Teks Arab
            <textarea name="arabicText" rows={4} dir="rtl" className="arabic-input" />
          </label>
          <label>
            Latin / transliterasi
            <textarea name="latinText" rows={3} />
          </label>
          <label>
            Arti / terjemah
            <textarea name="translation" rows={3} />
          </label>
          <div className="two-col">
            <label>
              Catatan sumber
              <input name="sourceNote" placeholder="Kitab/buku/ustaz/sumber keluarga" />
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
            Catatan tambahan
            <textarea name="notes" rows={3} />
          </label>
          <input type="hidden" name="isActive" value="on" />
          <button className="button primary" type="submit">Simpan bacaan</button>
        </form>
      ) : null}

      <form className="card search-card advanced-search" style={{ marginBottom: 18 }}>
        <label>
          Cari bacaan
          <span className="input-with-icon">
            <Search size={18} aria-hidden="true" />
            <input name="q" defaultValue={q || ''} placeholder="Judul, latin, arti, sumber, catatan" />
          </span>
        </label>
        <div className="two-col">
          <label>
            Kategori
            <select name="category" defaultValue={category || ''}>
              <option value="">Semua kategori</option>
              {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <div className="button-row" style={{ alignItems: 'end' }}>
            <button className="button primary" type="submit"><Search size={17} />Terapkan filter</button>
            <Link className="button" href="/others/readings">Reset</Link>
          </div>
        </div>
      </form>

      <div className="reading-list">
        {readings.map((reading) => (
          <article className="card reading-card" key={reading.id}>
            <div className="section-title-row">
              <div>
                <h2>{reading.title}</h2>
                <p>{readingCategoryLabels[reading.category]} · {documentVisibilityLabels[reading.visibility]} · {formatDate(reading.createdAt)}</p>
              </div>
              {!reading.isActive ? <span className="status status-draft">Nonaktif</span> : null}
            </div>
            {reading.arabicText ? <p className="arabic-text" dir="rtl">{reading.arabicText}</p> : null}
            {reading.latinText ? <p className="reading-latin">{reading.latinText}</p> : null}
            {reading.translation ? <p className="reading-translation">{reading.translation}</p> : null}
            {reading.sourceNote || reading.notes ? <small className="help-text">{reading.sourceNote || ''}{reading.sourceNote && reading.notes ? ' — ' : ''}{reading.notes || ''}</small> : null}
          </article>
        ))}
        {readings.length === 0 ? <div className="card empty">Belum ada data bacaan yang dapat Anda akses.</div> : null}
      </div>
    </AppShell>
  );
}
