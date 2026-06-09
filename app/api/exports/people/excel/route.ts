export const runtime = 'nodejs';

import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { formatDate } from '@/lib/format';

function buildWhere(url: URL) {
  const q = url.searchParams.get('q')?.trim();
  const wilayah = url.searchParams.get('wilayah')?.trim();
  const branchId = url.searchParams.get('branchId')?.trim();
  const generationParam = url.searchParams.get('generation')?.trim();
  const generation = generationParam ? Number.parseInt(generationParam, 10) : undefined;

  return {
    isArchived: false,
    ...(q
      ? {
          OR: [
            { fullName: { contains: q, mode: 'insensitive' as const } },
            { nickname: { contains: q, mode: 'insensitive' as const } },
            { arabicName: { contains: q, mode: 'insensitive' as const } },
            { domicile: { contains: q, mode: 'insensitive' as const } }
          ]
        }
      : {}),
    ...(Number.isFinite(generation) ? { generation } : {}),
    ...(branchId ? { branchId } : {}),
    ...(wilayah ? { domicile: { contains: wilayah, mode: 'insensitive' as const } } : {})
  };
}

function escapeHtml(value: unknown) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function GET(request: Request) {
  await requireUser();
  const url = new URL(request.url);
  const people = await prisma.person.findMany({
    where: buildWhere(url),
    include: { branch: true },
    orderBy: [{ generation: 'asc' }, { fullName: 'asc' }],
    take: 5000
  });

  const rows = people.map((person, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHtml(person.fullName)}</td>
      <td>${escapeHtml(person.nickname || '')}</td>
      <td>${escapeHtml(person.arabicName || '')}</td>
      <td>${escapeHtml(person.generation || '')}</td>
      <td>${escapeHtml(person.branch?.name || '')}</td>
      <td>${escapeHtml(person.domicile || '')}</td>
      <td>${escapeHtml(person.gender)}</td>
      <td>${escapeHtml(person.lifeStatus)}</td>
      <td>${escapeHtml(person.birthPlace || '')}</td>
      <td>${escapeHtml(person.birthDate ? formatDate(person.birthDate) : '')}</td>
      <td>${escapeHtml(person.verificationStatus)}</td>
    </tr>`).join('');

  const html = `<!doctype html>
<html><head><meta charset="utf-8" /></head><body>
<table border="1">
<thead><tr><th>No</th><th>Nama</th><th>Panggilan</th><th>Nama Arab/Ejaan</th><th>Generasi</th><th>Cabang</th><th>Domisili</th><th>Gender</th><th>Status Hidup</th><th>Tempat Lahir</th><th>Tanggal Lahir</th><th>Status Data</th></tr></thead>
<tbody>${rows}</tbody>
</table>
</body></html>`;

  return new Response('\ufeff' + html, {
    headers: {
      'Content-Type': 'application/vnd.ms-excel; charset=utf-8',
      'Content-Disposition': 'attachment; filename="data-anggota.xls"'
    }
  });
}
