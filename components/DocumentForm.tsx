'use client';

import { UploadCloud } from 'lucide-react';
import type { Person } from '@prisma/client';
import { uploadDocumentAction } from '@/app/actions/documents';

export function DocumentForm({ people }: { people: Pick<Person, 'id' | 'fullName'>[] }) {
  return (
    <form className="card form-section" action={uploadDocumentAction}>
      <h2><UploadCloud size={21} aria-hidden="true" />Unggah arsip</h2>
      <label>
        Judul dokumen
        <input name="title" required placeholder="Contoh: Foto keluarga tahun 1985" />
      </label>
      <label>
        Jenis dokumen
        <select name="kind" defaultValue="PHOTO">
          <option value="PHOTO">Foto</option>
          <option value="CERTIFICATE">Akta/sertifikat</option>
          <option value="NASAB_NOTE">Catatan nasab</option>
          <option value="FAMILY_ARCHIVE">Arsip keluarga</option>
          <option value="AUDIO">Audio</option>
          <option value="VIDEO">Video</option>
          <option value="OTHER">Lainnya</option>
        </select>
      </label>
      <label>
        Terkait anggota
        <select name="personId" defaultValue="">
          <option value="">Tidak terkait satu orang</option>
          {people.map((person) => (
            <option value={person.id} key={person.id}>
              {person.fullName}
            </option>
          ))}
        </select>
      </label>
      <div className="two-col">
        <label>
          Level akses
          <select name="visibility" defaultValue="MEMBERS">
            <option value="MEMBERS">Semua anggota login</option>
            <option value="ADMIN_ONLY">Admin cabang & super admin</option>
            <option value="SUPER_ADMIN_ONLY">Super admin saja</option>
          </select>
        </label>
        <label className="checkbox-card">
          <input type="checkbox" name="isSensitive" />
          <span>Dokumen sensitif</span>
          <small>Contoh: KTP, KK, akta, data kontak pribadi, atau dokumen internal keluarga.</small>
        </label>
      </div>
      <label>
        File
        <input type="file" name="file" required />
        <small className="photo-upload-note"><UploadCloud size={14} aria-hidden="true" /> Gambar maksimal 100 KB. Dokumen non-gambar maksimal 200 KB.</small>
      </label>
      <label>
        Keterangan
        <textarea name="description" rows={3} />
      </label>
      <button className="button primary" type="submit">
        <UploadCloud size={17} aria-hidden="true" />
        Unggah
      </button>
    </form>
  );
}
