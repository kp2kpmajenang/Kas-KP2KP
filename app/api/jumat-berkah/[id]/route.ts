import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/utils/response';
import { requireRole, AuthError } from '@/lib/auth/authorization';
import { editJumatBerkah } from '@/lib/finance/jumat-berkah';
import { TransaksiInputSchema } from '@/lib/validation/validation';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole('BENDAHARA');
    const { id } = await params;

    if (!id) {
      return apiError('ID transaksi Jumat Berkah wajib diisi.', 400);
    }

    const body = await request.json();
    const parsed = TransaksiInputSchema.safeParse(body);

    if (!parsed.success) {
      const msg =
        parsed.error.issues[0]?.message ||
        'Data transaksi Jumat Berkah tidak valid.';
      return apiError(msg, 400);
    }

    const updated = await editJumatBerkah(id, parsed.data, user);
    return apiSuccess(
      updated,
      'Catatan Jumat Berkah berhasil diperbarui.'
    );
  } catch (err: any) {
    if (err instanceof AuthError) {
      return apiError(err.message, err.status);
    }
    return apiError(
      err.message || 'Gagal memperbarui catatan Jumat Berkah.',
      500
    );
  }
}
