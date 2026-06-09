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

function escapePdf(text: string) {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function chunk<T>(items: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function createPdf(lines: string[]) {
  const pages = chunk(lines, 46);
  const objects: string[] = [];
  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push('');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');

  const pageRefs: string[] = [];
  for (let i = 0; i < pages.length; i += 1) {
    const pageObjId = objects.length + 1;
    const contentObjId = pageObjId + 1;
    pageRefs.push(`${pageObjId} 0 R`);
    const body = ['BT /F1 10 Tf 40 800 Td'];
    for (const line of pages[i]) {
      body.push(`(${escapePdf(line.slice(0, 118))}) Tj 0 -15 Td`);
    }
    body.push('ET');
    const stream = body.join('\n');
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObjId} 0 R >>`);
    objects.push(`<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`);
  }

  objects[1] = `<< /Type /Pages /Kids [${pageRefs.join(' ')}] /Count ${pages.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf);
}

export async function GET(request: Request) {
  await requireUser();
  const url = new URL(request.url);
  const people = await prisma.person.findMany({
    where: buildWhere(url),
    include: { branch: true },
    orderBy: [{ generation: 'asc' }, { fullName: 'asc' }],
    take: 1000
  });

  const lines = [
    'DATA ANGGOTA KELUARGA',
    `Diekspor: ${formatDate(new Date())}`,
    `Jumlah data: ${people.length}`,
    ' ',
    'No | Nama | Generasi | Cabang | Domisili | Status',
    '-'.repeat(112),
    ...people.map((person, idx) => [
      String(idx + 1),
      person.fullName,
      person.generation ? `Generasi ${person.generation}` : '-',
      person.branch?.name || '-',
      person.domicile || '-',
      person.verificationStatus
    ].join(' | '))
  ];

  const pdf = createPdf(lines);
  return new Response(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="data-anggota.pdf"'
    }
  });
}
