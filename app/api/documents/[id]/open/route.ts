export const runtime = 'nodejs';

import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { canViewDocument } from '@/lib/document-access';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const document = await prisma.document.findUnique({ where: { id } });

  if (!document || !canViewDocument(user.role, document.visibility)) {
    return new Response('Dokumen tidak ditemukan atau akses ditolak.', { status: 403 });
  }

  return Response.redirect(document.url, 302);
}
