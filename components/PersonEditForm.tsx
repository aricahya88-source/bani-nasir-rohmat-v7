'use client';

import { useState } from 'react';
import { Save, UserRoundPen } from 'lucide-react';
import type { Gender, LifeStatus } from '@prisma/client';
import { updatePersonAction } from '@/app/actions/people';

type PersonOption = { id: string; fullName: string };

type PersonEditValue = {
  id: string;
  fullName: string;
  nickname: string | null;
  arabicName: string | null;
  gender: Gender;
  lifeStatus: LifeStatus;
  birthPlace: string | null;
  birthDate: string | null;
  deathPlace: string | null;
  deathDate: string | null;
  domicile: string | null;
  phone: string | null;
  occupation: string | null;
  education: string | null;
  biography: string | null;
  sourceNote: string | null;
  generation: number | null;
  isBaniDescendant: boolean;
  externalFatherName: string | null;
  externalMotherName: string | null;
};

function PersonSelectOptions({ people }: { people: PersonOption[] }) {
  return (
    <>
      <option value="">Belum ditentukan</option>
      {people.map((person) => (
        <option value={person.id} key={person.id}>
          {person.fullName} ({person.id})
        </option>
      ))}
    </>
  );
}

export function PersonEditForm({
  person,
  people,
  currentFatherId,
  currentMotherId
}: {
  person: PersonEditValue;
  people: PersonOption[];
  currentFatherId?: string | null;
  currentMotherId?: string | null;
}) {
  const [lineageType, setLineageType] = useState<'BANI' | 'NON_BANI'>(person.isBaniDescendant ? 'BANI' : 'NON_BANI');
  const isBani = lineageType === 'BANI';

  return (
    <form className="card form-section" action={updatePersonAction}>
      <input type="hidden" name="personId" value={person.id} />
      <h2><UserRoundPen size={21} aria-hidden="true" />Edit data anggota</h2>
      <div className="two-col">
        <label>Nama lengkap<input name="fullName" required defaultValue={person.fullName} /></label>
        <label>Nama panggilan<input name="nickname" defaultValue={person.nickname || ''} /></label>
      </div>
      <label>Nama Arab / ejaan lain<input name="arabicName" defaultValue={person.arabicName || ''} /></label>
      <div className="three-col">
        <label>Jenis kelamin
          <select name="gender" defaultValue={person.gender}>
            <option value="UNKNOWN">Belum diketahui</option>
            <option value="MALE">Laki-laki</option>
            <option value="FEMALE">Perempuan</option>
          </select>
        </label>
        <label>Status hidup
          <select name="lifeStatus" defaultValue={person.lifeStatus}>
            <option value="UNKNOWN">Belum diketahui</option>
            <option value="LIVING">Hidup</option>
            <option value="DECEASED">Wafat</option>
          </select>
        </label>
        <label>Generasi<input name="generation" type="number" min="1" defaultValue={person.generation || ''} /></label>
      </div>
      <div className="two-col">
        <label>Tempat lahir<input name="birthPlace" defaultValue={person.birthPlace || ''} /></label>
        <label>Tanggal lahir<input type="date" name="birthDate" defaultValue={person.birthDate || ''} /></label>
      </div>
      <div className="two-col">
        <label>Tempat wafat<input name="deathPlace" defaultValue={person.deathPlace || ''} /></label>
        <label>Tanggal wafat<input type="date" name="deathDate" defaultValue={person.deathDate || ''} /></label>
      </div>
      <div className="two-col">
        <label>Domisili<input name="domicile" defaultValue={person.domicile || ''} /></label>
        <label>Nomor kontak<input name="phone" defaultValue={person.phone || ''} /></label>
      </div>
      <div className="two-col">
        <label>Pekerjaan<input name="occupation" defaultValue={person.occupation || ''} /></label>
        <label>Pendidikan<input name="education" defaultValue={person.education || ''} /></label>
      </div>
      <label>Biografi singkat<textarea name="biography" rows={4} defaultValue={person.biography || ''} /></label>
      <label>Catatan sumber data<textarea name="sourceNote" rows={3} defaultValue={person.sourceNote || ''} /></label>

      <div className="lineage-note">Cabang keluarga tetap otomatis mengikuti ayah. Jika ayah belum memiliki cabang, sistem membuat cabang berdasarkan ayah tersebut.</div>
      <label>Status keturunan
        <select name="lineageType" value={lineageType} onChange={(event) => setLineageType(event.target.value as 'BANI' | 'NON_BANI')}>
          <option value="BANI">Keturunan Bani</option>
          <option value="NON_BANI">Bukan keturunan Bani</option>
        </select>
      </label>
      {isBani ? (
        <div className="two-col">
          <label>Ayah dari data yang sudah diupload
            <select name="fatherId" defaultValue={currentFatherId || ''}>
              <PersonSelectOptions people={people} />
            </select>
          </label>
          <label>Ibu dari data yang sudah diupload
            <select name="motherId" defaultValue={currentMotherId || ''}>
              <PersonSelectOptions people={people} />
            </select>
          </label>
        </div>
      ) : (
        <div className="two-col">
          <label>Nama ayah<input name="externalFatherName" defaultValue={person.externalFatherName || ''} /></label>
          <label>Nama ibu<input name="externalMotherName" defaultValue={person.externalMotherName || ''} /></label>
        </div>
      )}
      <button className="button primary" type="submit"><Save size={17} aria-hidden="true" />Simpan perubahan</button>
    </form>
  );
}
