import { notFound } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { PersonEditForm } from '@/components/PersonEditForm';
import { StatusBadge } from '@/components/StatusBadge';
import { Camera, KeyRound, UserRound } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { formatDate } from '@/lib/format';
import { canManagePeople, canVerify } from '@/lib/roles';
import { canViewDocument } from '@/lib/document-access';
import { updatePersonPhotoAction, verifyPersonAction } from '@/app/actions/people';

const relationLabels: Record<string, string> = {
  FATHER: 'Ayah dari',
  MOTHER: 'Ibu dari',
  SPOUSE: 'Pasangan dari',
  CHILD: 'Anak dari',
  ADOPTIVE_CHILD: 'Anak angkat dari',
  GUARDIAN: 'Wali dari'
};

const reverseRelationLabels: Record<string, string> = {
  FATHER: 'Ayah',
  MOTHER: 'Ibu',
  SPOUSE: 'Pasangan',
  CHILD: 'Anak',
  ADOPTIVE_CHILD: 'Anak angkat',
  GUARDIAN: 'Wali'
};

const errorMessages: Record<string, string> = {
  nama: 'Nama lengkap wajib diisi.',
  foto_100kb: 'Ukuran foto maksimal 100 KB. Kompres gambar terlebih dahulu, lalu unggah ulang.',
  foto_tipe: 'Format foto harus JPG, PNG, atau WebP.'
};

function dateInputValue(date?: Date | null) {
  if (!date) return null;
  return date.toISOString().slice(0, 10);
}

export default async function PersonDetailPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ error?: string; createdUser?: string; createdPassword?: string; updated?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const sp = searchParams ? await searchParams : {};
  const person = await prisma.person.findUnique({
    where: { id },
    include: {
      branch: true,
      user: true,
      documents: true,
      relationshipsFrom: { include: { toPerson: true } },
      relationshipsTo: { include: { fromPerson: true } }
    }
  });

  if (!person) notFound();

  const canEdit = canManagePeople(user.role) || user.personId === person.id;
  const visibleDocuments = person.documents.filter((doc) => canViewDocument(user.role, doc.visibility));
  const fatherRel = person.relationshipsTo.find((rel) => rel.type === 'FATHER');
  const motherRel = person.relationshipsTo.find((rel) => rel.type === 'MOTHER');
  const peopleOptions = canEdit
    ? await prisma.person.findMany({
        where: { id: { not: person.id }, isArchived: false },
        select: { id: true, fullName: true },
        orderBy: { fullName: 'asc' }
      })
    : [];

  const editPersonValue = {
    id: person.id,
    fullName: person.fullName,
    nickname: person.nickname,
    arabicName: person.arabicName,
    gender: person.gender,
    lifeStatus: person.lifeStatus,
    birthPlace: person.birthPlace,
    birthDate: dateInputValue(person.birthDate),
    deathPlace: person.deathPlace,
    deathDate: dateInputValue(person.deathDate),
    domicile: person.domicile,
    phone: person.phone,
    occupation: person.occupation,
    education: person.education,
    biography: person.biography,
    sourceNote: person.sourceNote,
    generation: person.generation,
    isBaniDescendant: person.isBaniDescendant,
    externalFatherName: person.externalFatherName,
    externalMotherName: person.externalMotherName
  };

  return (
    <AppShell user={user}>
      <PageHeader title={person.fullName} description={person.arabicName || person.nickname || 'Profil anggota keluarga'} />
      {sp.error && errorMessages[sp.error] ? <div className="alert upload-alert">{errorMessages[sp.error]}</div> : null}
      {sp.updated ? <div className="alert success-alert upload-alert">Data anggota berhasil diperbarui.</div> : null}
      {sp.createdUser && sp.createdPassword ? (
        <section className="card credentials-card upload-alert">
          <h2><KeyRound size={21} aria-hidden="true" />Akun anggota berhasil dibuat</h2>
          <p>Simpan dan kirimkan data login berikut kepada anggota. Password ini hanya ditampilkan saat ini.</p>
          <div className="credentials-grid">
            <div><span>Username</span><strong>{sp.createdUser}</strong></div>
            <div><span>Password awal</span><strong>{sp.createdPassword}</strong></div>
          </div>
          <small>Anggota dapat masuk memakai username tersebut atau email lokal otomatis yang dibuat sistem.</small>
        </section>
      ) : null}

      <div className="profile-grid">
        <section className="card profile-photo-card">
          <h2>Foto Profil</h2>
          <div className="profile-photo-wrap">
            {person.profilePhotoUrl ? (
              <img src={person.profilePhotoUrl} alt={`Foto profil ${person.fullName}`} />
            ) : (
              <div className="profile-photo-placeholder">
                <UserRound size={54} aria-hidden="true" />
                <strong>Belum ada foto</strong>
              </div>
            )}
          </div>
          {canEdit ? (
            <form className="form-section" action={updatePersonPhotoAction}>
              <input type="hidden" name="personId" value={person.id} />
              <label>
                Upload / ganti foto
                <input type="file" name="profilePhoto" accept="image/jpeg,image/png,image/webp" required />
                <small className="photo-upload-note"><Camera size={14} aria-hidden="true" /> Maksimal 100 KB. Format JPG, PNG, atau WebP.</small>
              </label>
              <button className="button primary" type="submit">
                <Camera size={17} aria-hidden="true" />
                Simpan foto
              </button>
            </form>
          ) : null}
        </section>

        <section className="card kv">
          <h2>Profil</h2>
          <div><span>Status data</span><strong><StatusBadge status={person.verificationStatus} /></strong></div>
          <div><span>Jenis keturunan</span><strong>{person.isBaniDescendant ? 'Keturunan Bani' : 'Bukan keturunan Bani'}</strong></div>
          <div><span>Cabang</span><strong>{person.branch?.name || '-'}</strong></div>
          <div><span>Akun login</span><strong>{person.user?.username || '-'}</strong></div>
          <div><span>Generasi</span><strong>{person.generation ? `Generasi ${person.generation}` : '-'}</strong></div>
          <div><span>Jenis kelamin</span><strong>{person.gender === 'MALE' ? 'Laki-laki' : person.gender === 'FEMALE' ? 'Perempuan' : '-'}</strong></div>
          <div><span>Status hidup</span><strong>{person.lifeStatus === 'LIVING' ? 'Hidup' : person.lifeStatus === 'DECEASED' ? 'Wafat' : '-'}</strong></div>
          <div><span>Lahir</span><strong>{person.birthPlace || '-'} {person.birthDate ? `, ${formatDate(person.birthDate)}` : ''}</strong></div>
          <div><span>Wafat</span><strong>{person.deathPlace || '-'} {person.deathDate ? `, ${formatDate(person.deathDate)}` : ''}</strong></div>
          <div><span>Domisili</span><strong>{person.domicile || '-'}</strong></div>
          <div><span>Kontak</span><strong>{person.phone || '-'}</strong></div>
          <div><span>Pekerjaan</span><strong>{person.occupation || '-'}</strong></div>
          <div><span>Pendidikan</span><strong>{person.education || '-'}</strong></div>
          <div><span>Catatan sumber</span><strong>{person.sourceNote || '-'}</strong></div>
          {canVerify(user.role) && person.verificationStatus !== 'VERIFIED' ? (
            <form action={verifyPersonAction}>
              <input type="hidden" name="personId" value={person.id} />
              <button className="button primary" type="submit">Tandai terverifikasi</button>
            </form>
          ) : null}
        </section>

        <section className="card">
          <h2>Biografi</h2>
          <p style={{ lineHeight: 1.7 }}>{person.biography || person.notes || 'Belum ada biografi.'}</p>
        </section>
      </div>

      {canEdit ? (
        <div style={{ marginTop: 18 }}>
          <PersonEditForm
            person={editPersonValue}
            people={peopleOptions}
            currentFatherId={fatherRel?.fromPersonId || null}
            currentMotherId={motherRel?.fromPersonId || null}
          />
        </div>
      ) : null}

      <div className="grid" style={{ marginTop: 18 }}>
        <section className="card">
          <h2>Relasi keluarga</h2>
          <div className="table-card" style={{ boxShadow: 'none' }}>
            <table>
              <thead><tr><th>Relasi</th><th>Nama</th><th>Status</th></tr></thead>
              <tbody>
                {!person.isBaniDescendant && (person.externalFatherName || person.externalMotherName) ? (
                  <>
                    {person.externalFatherName ? <tr><td>Ayah</td><td>{person.externalFatherName}</td><td><span className="status status-pending">Diketik manual</span></td></tr> : null}
                    {person.externalMotherName ? <tr><td>Ibu</td><td>{person.externalMotherName}</td><td><span className="status status-pending">Diketik manual</span></td></tr> : null}
                  </>
                ) : null}
                {person.relationshipsTo.map((rel) => (
                  <tr key={rel.id}>
                    <td>{reverseRelationLabels[rel.type]}</td>
                    <td>{rel.fromPerson.fullName}</td>
                    <td><StatusBadge status={rel.verificationStatus} /></td>
                  </tr>
                ))}
                {person.relationshipsFrom.map((rel) => (
                  <tr key={rel.id}>
                    <td>{relationLabels[rel.type]}</td>
                    <td>{rel.toPerson.fullName}</td>
                    <td><StatusBadge status={rel.verificationStatus} /></td>
                  </tr>
                ))}
                {person.relationshipsTo.length + person.relationshipsFrom.length === 0 && !person.externalFatherName && !person.externalMotherName ? (
                  <tr><td colSpan={3} className="empty">Belum ada relasi keluarga.</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <h2>Arsip terkait</h2>
          <div className="table-card" style={{ boxShadow: 'none' }}>
            <table>
              <thead><tr><th>Judul</th><th>Jenis</th><th>Tanggal</th></tr></thead>
              <tbody>
                {visibleDocuments.map((doc) => (
                  <tr key={doc.id}>
                    <td><a href={`/api/documents/${doc.id}/open`} target="_blank" rel="noreferrer"><strong>{doc.title}</strong></a><br /><small>{doc.description || ''}</small></td>
                    <td>{doc.kind}{doc.isSensitive ? <><br /><span className="status status-pending">Sensitif</span></> : null}</td>
                    <td>{formatDate(doc.createdAt)}</td>
                  </tr>
                ))}
                {visibleDocuments.length === 0 ? <tr><td colSpan={3} className="empty">Belum ada arsip yang dapat Anda akses.</td></tr> : null}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
