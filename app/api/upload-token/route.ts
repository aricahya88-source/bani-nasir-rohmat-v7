import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/session';

const MAX_CLIENT_UPLOAD_BYTES = 200 * 1024;

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !['SUPER_ADMIN', 'BRANCH_ADMIN', 'EDITOR'].includes(user.role)) {
    return NextResponse.json({ error: 'Tidak diizinkan' }, { status: 403 });
  }

  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
        maximumSizeInBytes: MAX_CLIENT_UPLOAD_BYTES,
        tokenPayload: JSON.stringify({ userId: user.id })
      }),
      onUploadCompleted: async () => {
        // Untuk unggahan besar, simpan metadata ke tabel Document dari UI setelah URL diterima.
      }
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Upload gagal' }, { status: 400 });
  }
}
