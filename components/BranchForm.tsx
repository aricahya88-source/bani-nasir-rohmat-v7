'use client';

import { GitBranch, Plus } from 'lucide-react';
import { createBranchAction } from '@/app/actions/branches';

export function BranchForm() {
  return (
    <form action={createBranchAction} className="inline-form card accent-form">
      <div className="form-icon" aria-hidden="true"><GitBranch size={22} /></div>
      <label>
        Nama cabang
        <input name="name" placeholder="Contoh: Keturunan KH. Fulan" required />
      </label>
      <label>
        Keterangan
        <input name="description" placeholder="Wilayah, leluhur, atau catatan singkat" />
      </label>
      <button className="button primary" type="submit">
        <Plus size={17} aria-hidden="true" />
        Tambah cabang
      </button>
    </form>
  );
}
