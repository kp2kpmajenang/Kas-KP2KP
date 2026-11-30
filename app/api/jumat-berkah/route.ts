import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/utils/response';
import {
  requireAuth,
  requireRole,
  AuthError,
} from '@/lib/auth/authorization';
import {
  getJumatBerkah,
  tambahJumatBerkah,
} from '@/lib/finance/jumat-berkah';
import { TransaksiInputSchema } from '@/lib/validation/validation';

export async function GET(request: NextRequest) {
  try {
    await requireAuth();

    const searchParams = request.nextUrl.searchParams;
    const periode = searchParams.get('periode') || undefined;
    const includeBatal = searchParams.get('includeBatal') === 'true';

    const data = await getJumatBerkah(periode, includeBatal);
    return apiSuccess(data);
  } catch (err: any) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError(
      err.message || 'Gagal memuat catatan Jumat Berkah.',
      500
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole('BENDAHARA');

    const body = await request.json();
    const parsed = TransaksiInputSchema.safeParse(body);

    if (!parsed.success) {
      const msg =
        parsed.error.issues[0]?.message ||
        'Data transaksi Jumat Berkah tidak valid.';
      return apiError(msg, 400);
    }

    const created = await tambahJumatBerkah(parsed.data, user);
    return apiSuccess(
      created,
      'Transaksi Jumat Berkah berhasil dicatat.',
      201
    );
  } catch (err: any) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError(
      err.message || 'Gagal menyimpan transaksi Jumat Berkah.',
      500
    );
  }
}
