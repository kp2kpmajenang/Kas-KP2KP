import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/utils/response';
import { requireRole, AuthError } from '@/lib/auth/authorization';
import { batalkanJumatBerkah } from '@/lib/finance/jumat-berkah';

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole('BENDAHARA');
    const { id } = await params;

    if (!id) {
      return apiError('ID transaksi Jumat Berkah wajib diisi.', 400);
    }

    const result = await batalkanJumatBerkah(id, user);
    return apiSuccess(
      result,
      'Transaksi Jumat Berkah berhasil dibatalkan.'
    );
  } catch (err: any) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError(
      err.message || 'Gagal membatalkan transaksi Jumat Berkah.',
      500
    );
  }
}
