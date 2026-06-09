import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { PersonForm } from '@/components/PersonForm';
import { prisma } from '@/lib/db';
import { requireAnyRole } from '@/lib/session';

const errorMessages: Record<string, string> = {
  nama: 'Nama lengkap wajib diisi.',
  foto_100kb: 'Ukuran foto maksimal 100 KB. Kompres gambar terlebih dahulu, lalu unggah ulang.',
  foto_tipe: 'Format foto harus JPG, PNG, atau WebP.'
};

export default async function NewPersonPage({ searchParams }: { searchParams?: Promise<{ error?: string }> }) {
  const user = await requireAnyRole(['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR']);
  const params = searchParams ? await searchParams : {};
  const people = await prisma.person.findMany({
    where: { isArchived: false },
    select: { id: true, fullName: true },
    orderBy: { fullName: 'asc' }
  });

  return (
    <AppShell user={user}>
      <PageHeader
        title="Tambah Anggota"
        description="Masukkan data utama dan relasi awal. Cabang mengikuti ayah secara otomatis dan akun anggota dibuat saat data disimpan."
      />
      {params.error && errorMessages[params.error] ? <div className="alert upload-alert">{errorMessages[params.error]}</div> : null}
      <PersonForm people={people} />
    </AppShell>
  );
}
