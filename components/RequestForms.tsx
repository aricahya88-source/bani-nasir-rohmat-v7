'use client';

import { Check, ClipboardEdit, Send, X } from 'lucide-react';
import type { Person } from '@prisma/client';
import { createChangeRequestAction, reviewChangeRequestAction } from '@/app/actions/requests';

export function ChangeRequestForm({ people }: { people: Pick<Person, 'id' | 'fullName'>[] }) {
  return (
    <form className="card form-section" action={createChangeRequestAction}>
      <h2><ClipboardEdit size={21} aria-hidden="true" />Ajukan koreksi data</h2>
      <label>
        Terkait anggota
        <select name="personId" defaultValue="">
          <option value="">Umum / tidak terkait satu orang</option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.fullName}
            </option>
          ))}
        </select>
      </label>
      <label>
        Judul koreksi
        <input name="title" required placeholder="Contoh: Koreksi nama ayah" />
      </label>
      <label>
        Detail
        <textarea name="detail" rows={4} required placeholder="Tuliskan data yang perlu diperbaiki dan sumbernya." />
      </label>
      <button className="button primary" type="submit">
        <Send size={17} aria-hidden="true" />
        Kirim koreksi
      </button>
    </form>
  );
}

export function ReviewRequestForm({ requestId }: { requestId: string }) {
  return (
    <form action={reviewChangeRequestAction} className="review-form">
      <input type="hidden" name="requestId" value={requestId} />
      <input name="reviewNote" placeholder="Catatan pemeriksaan" />
      <button className="button" name="decision" value="APPROVED" type="submit">
        <Check size={16} aria-hidden="true" />
        Setujui
      </button>
      <button className="button ghost" name="decision" value="REJECTED" type="submit">
        <X size={16} aria-hidden="true" />
        Tolak
      </button>
    </form>
  );
}
