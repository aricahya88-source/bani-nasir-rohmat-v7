'use client';

import { useState } from 'react';
import { Camera, Save, UserRound } from 'lucide-react';
import type { Person } from '@prisma/client';
import { createPersonAction } from '@/app/actions/people';

type PersonOption = Pick<Person, 'id' | 'fullName'>;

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

export function PersonForm({ people }: { people: PersonOption[] }) {
  const [lineageType, setLineageType] = useState<'BANI' | 'NON_BANI'>('BANI');
  const isBani = lineageType === 'BANI';

  return (
    <form className="form-grid" action={createPersonAction}>
      <section className="card form-section">
        <h2><UserRound size={21} aria-hidden="true" />Data utama</h2>
        <label>
          Nama lengkap
          <input name="fullName" required placeholder="Nama lengkap" />
        </label>
        <label>
          Nama panggilan
          <input name="nickname" placeholder="Nama panggilan" />
        </label>
        <label>
          Nama Arab / ejaan lain
          <input name="arabicName" placeholder="Nama Arab atau varian ejaan" />
        </label>
        <div className="two-col">
          <label>
            Jenis kelamin
            <select name="gender" defaultValue="UNKNOWN">
              <option value="UNKNOWN">Belum diketahui</option>
              <option value="MALE">Laki-laki</option>
              <option value="FEMALE">Perempuan</option>
            </select>
          </label>
          <label>
            Status hidup
            <select name="lifeStatus" defaultValue="UNKNOWN">
              <option value="UNKNOWN">Belum diketahui</option>
              <option value="LIVING">Hidup</option>
              <option value="DECEASED">Wafat</option>
            </select>
          </label>
        </div>
        <label>
          Generasi
          <input name="generation" type="number" min="1" placeholder="Kosongkan jika ingin mengikuti generasi orang tua" />
        </label>
        <div className="lineage-note">
          Cabang keluarga otomatis mengikuti ayah. Jika ayah belum memiliki cabang, sistem membuat cabang otomatis berdasarkan nama ayah.
        </div>
        <label>
          Foto profil
          <input type="file" name="profilePhoto" accept="image/jpeg,image/png,image/webp" />
          <small className="photo-upload-note"><Camera size={14} aria-hidden="true" /> Maksimal 100 KB. Format JPG, PNG, atau WebP. File asli disimpan di Vercel Blob, URL disimpan di database.</small>
        </label>
      </section>

      <section className="card form-section">
        <h2>Kelahiran dan wafat</h2>
        <div className="two-col">
          <label>
            Tempat lahir
            <input name="birthPlace" />
          </label>
          <label>
            Tanggal lahir
            <input type="date" name="birthDate" />
          </label>
        </div>
        <div className="two-col">
          <label>
            Tempat wafat
            <input name="deathPlace" />
          </label>
          <label>
            Tanggal wafat
            <input type="date" name="deathDate" />
          </label>
        </div>
      </section>

      <section className="card form-section">
        <h2>Kontak dan keterangan</h2>
        <label>
          Domisili
          <input name="domicile" placeholder="Kota/kabupaten/provinsi" />
        </label>
        <label>
          Nomor kontak
          <input name="phone" placeholder="Opsional, batasi akses bila sensitif" />
        </label>
        <div className="two-col">
          <label>
            Pekerjaan
            <input name="occupation" />
          </label>
          <label>
            Pendidikan
            <input name="education" />
          </label>
        </div>
        <label>
          Biografi singkat
          <textarea name="biography" rows={4} />
        </label>
        <label>
          Catatan sumber data
          <textarea name="sourceNote" rows={3} placeholder="Dokumen, kesaksian sesepuh, catatan nasab, dll." />
        </label>
      </section>

      <section className="card form-section">
        <h2>Relasi nasab awal</h2>
        <label>
          Status keturunan
          <select name="lineageType" value={lineageType} onChange={(event) => setLineageType(event.target.value as 'BANI' | 'NON_BANI')}>
            <option value="BANI">Keturunan Bani</option>
            <option value="NON_BANI">Bukan keturunan Bani</option>
          </select>
        </label>

        {isBani ? (
          <>
            <label>
              Ayah dari data yang sudah diupload
              <select name="fatherId" defaultValue="">
                <PersonSelectOptions people={people} />
              </select>
            </label>
            <label>
              Ibu dari data yang sudah diupload
              <select name="motherId" defaultValue="">
                <PersonSelectOptions people={people} />
              </select>
            </label>
          </>
        ) : (
          <>
            <label>
              Nama ayah
              <input name="externalFatherName" placeholder="Ketik nama ayah" />
            </label>
            <label>
              Nama ibu
              <input name="externalMotherName" placeholder="Ketik nama ibu" />
            </label>
          </>
        )}

        <div className="lineage-note">
          Setiap anggota yang disimpan akan dibuatkan akun login otomatis berupa username dan password awal.
        </div>
        <button className="button primary" type="submit">
          <Save size={17} aria-hidden="true" />
          Simpan anggota
        </button>
      </section>
    </form>
  );
}
