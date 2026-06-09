export function formatDate(date?: Date | string | null) {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(d);
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export function emptyToNull(value: FormDataEntryValue | null) {
  const str = typeof value === 'string' ? value.trim() : '';
  return str.length ? str : null;
}

export function dateOrNull(value: FormDataEntryValue | null) {
  const str = typeof value === 'string' ? value.trim() : '';
  return str ? new Date(str) : null;
}
