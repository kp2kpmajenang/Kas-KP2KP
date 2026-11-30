import {
  getSheetRows,
  appendSheetRow,
  updateSheetRange,
  ensureSheetExists,
} from '../google-sheets/sheets';
import {
  SHEET_JUMAT_BERKAH,
  COL_TRANSAKSI,
  APP_TIMEZONE,
} from '../google-sheets/constants';
import { formatTanggal, formatTimestamp, formatDateKey } from '../utils/date';
import { catatAuditLog } from '../audit/audit-log';
import { AuthenticatedUser } from '../auth/authorization';
import { TransaksiItem, TambahTransaksiInput } from './transactions';

const JUMAT_BERKAH_HEADERS = [
  'ID_TRANSAKSI',
  'TANGGAL',
  'JENIS',
  'URAIAN',
  'NOMINAL',
  'KETERANGAN',
  'PERIODE',
  'CREATED_AT',
  'UPDATED_AT',
  'STATUS',
];

export interface JumatBerkahSummary {
  saldoTotal: number;
  totalMasukSemua: number;
  totalKeluarSemua: number;
  totalMasukPeriode: number;
  totalKeluarPeriode: number;
  jumlahTransaksi: number;
}

export interface JumatBerkahResult {
  transactions: TransaksiItem[];
  summary: JumatBerkahSummary;
}

/**
 * Generate ID unik khusus Jumat Berkah dengan format JB-YYYYMMDD-001.
 */
async function generateIdJumatBerkah(tanggalObj: Date): Promise<string> {
  const tanggalKey = formatDateKey(tanggalObj);
  const prefix = `JB-${tanggalKey}-`;

  const rows = await getSheetRows(SHEET_JUMAT_BERKAH, 'A2:A');
  let maxNomor = 0;

  for (const row of rows) {
    const id = String(row[0] || '').trim();
    if (id.startsWith(prefix)) {
      const partNum = id.substring(prefix.length);
      const num = parseInt(partNum, 10);
      if (!isNaN(num) && num > maxNomor) {
        maxNomor = num;
      }
    }
  }

  const nomorBaru = maxNomor + 1;
  return `${prefix}${String(nomorBaru).padStart(3, '0')}`;
}

/**
 * Mengambil daftar transaksi & ringkasan khusus Jumat Berkah dari sheet JUMAT_BERKAH.
 * Terpisah sepenuhnya dari sheet TRANSAKSI dan saldo Beranda.
 */
export async function getJumatBerkah(
  periode?: string,
  includeBatal = false
): Promise<JumatBerkahResult> {
  await ensureSheetExists(SHEET_JUMAT_BERKAH, JUMAT_BERKAH_HEADERS);

  const rows = await getSheetRows(SHEET_JUMAT_BERKAH, 'A2:J');
  const hasil: TransaksiItem[] = [];

  let totalMasukSemua = 0;
  let totalKeluarSemua = 0;
  let totalMasukPeriode = 0;
  let totalKeluarPeriode = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const id = String(row[COL_TRANSAKSI.ID - 1] || '').trim();
    if (!id) continue;

    const periodeData = String(row[COL_TRANSAKSI.PERIODE - 1] || '').trim();
    const status = String(row[COL_TRANSAKSI.STATUS - 1] || '')
      .trim()
      .toUpperCase();
    const jenis = String(row[COL_TRANSAKSI.JENIS - 1] || '')
      .trim()
      .toUpperCase() as 'MASUK' | 'KELUAR';
    const nominal = Number(row[COL_TRANSAKSI.NOMINAL - 1]) || 0;

    // Hitung akumulasi saldo Jumat Berkah seluruh periode (hanya AKTIF)
    if (status === 'AKTIF') {
      if (jenis === 'MASUK') totalMasukSemua += nominal;
      if (jenis === 'KELUAR') totalKeluarSemua += nominal;

      if (!periode || periodeData === periode) {
        if (jenis === 'MASUK') totalMasukPeriode += nominal;
        if (jenis === 'KELUAR') totalKeluarPeriode += nominal;
      }
    }

    if (periode && periodeData !== periode) continue;
    if (!includeBatal && status !== 'AKTIF') continue;

    const rawTgl = row[COL_TRANSAKSI.TANGGAL - 1];

    hasil.push({
      idTransaksi: id,
      tanggal: formatTanggal(rawTgl),
      rawTanggal: String(rawTgl || ''),
      jenis,
      uraian: String(row[COL_TRANSAKSI.URAIAN - 1] || '').trim(),
      nominal,
      keterangan: String(row[COL_TRANSAKSI.KETERANGAN - 1] || '').trim(),
      periode: periodeData,
      createdAt: formatTimestamp(row[COL_TRANSAKSI.CREATED_AT - 1]),
      updatedAt: formatTimestamp(row[COL_TRANSAKSI.UPDATED_AT - 1]),
      status,
      rowIndex: i + 2,
    });
  }

  hasil.sort((a, b) => b.idTransaksi.localeCompare(a.idTransaksi));

  return {
    transactions: hasil,
    summary: {
      saldoTotal: totalMasukSemua - totalKeluarSemua,
      totalMasukSemua,
      totalKeluarSemua,
      totalMasukPeriode,
      totalKeluarPeriode,
      jumlahTransaksi: hasil.length,
    },
  };
}

/**
 * Menambahkan transaksi khusus Jumat Berkah ke sheet JUMAT_BERKAH.
 */
export async function tambahJumatBerkah(
  data: TambahTransaksiInput,
  user?: AuthenticatedUser
): Promise<TransaksiItem> {
  if (!data) throw new Error('Data transaksi Jumat Berkah tidak ditemukan.');
  if (!data.tanggal) throw new Error('Tanggal transaksi wajib diisi.');

  const jenis = String(data.jenis || '').trim().toUpperCase();
  if (jenis !== 'MASUK' && jenis !== 'KELUAR') {
    throw new Error('Jenis transaksi harus MASUK atau KELUAR.');
  }

  const uraian = String(data.uraian || '').trim();
  if (!uraian) throw new Error('Uraian transaksi wajib diisi.');

  const nominal = Number(data.nominal);
  if (isNaN(nominal) || nominal <= 0) {
    throw new Error('Nominal harus berupa angka lebih dari 0.');
  }

  const tanggalDate = new Date(data.tanggal);
  if (isNaN(tanggalDate.getTime())) {
    throw new Error('Format tanggal transaksi tidak valid.');
  }

  await ensureSheetExists(SHEET_JUMAT_BERKAH, JUMAT_BERKAH_HEADERS);

  const parts = new Intl.DateTimeFormat('id-ID', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(tanggalDate);
  const y = parts.find((p) => p.type === 'year')?.value || '';
  const m = parts.find((p) => p.type === 'month')?.value || '';
  const periode = `${y}-${m}`;

  const keterangan = data.keterangan ? String(data.keterangan).trim() : '';
  const sekarangStr = formatTimestamp(new Date());
  const tanggalFormatStr = formatTanggal(tanggalDate);
  const status = 'AKTIF';

  let idTransaksi = '';
  const maxRetries = 3;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    idTransaksi = await generateIdJumatBerkah(tanggalDate);
    const existingRows = await getSheetRows(SHEET_JUMAT_BERKAH, 'A2:A');
    const duplicate = existingRows.some(
      (r) => String(r[0] || '').trim() === idTransaksi
    );
    if (!duplicate) break;
  }

  const rowData = [
    idTransaksi,
    tanggalFormatStr,
    jenis,
    uraian,
    nominal,
    keterangan,
    periode,
    sekarangStr,
    sekarangStr,
    status,
  ];

  await appendSheetRow(SHEET_JUMAT_BERKAH, rowData);

  await catatAuditLog(
    'TAMBAH_JUMAT_BERKAH',
    idTransaksi,
    `Jumat Berkah ${jenis} sebesar Rp${nominal} untuk "${uraian}". Periode: ${periode}`,
    '',
    user
  );

  return {
    idTransaksi,
    tanggal: tanggalFormatStr,
    rawTanggal: data.tanggal,
    jenis: jenis as 'MASUK' | 'KELUAR',
    uraian,
    nominal,
    keterangan,
    periode,
    createdAt: sekarangStr,
    updatedAt: sekarangStr,
    status,
  };
}

/**
 * Membatalkan transaksi Jumat Berkah (soft delete di sheet JUMAT_BERKAH).
 */
export async function batalkanJumatBerkah(
  idTransaksi: string,
  user?: AuthenticatedUser
): Promise<{ idTransaksi: string; status: 'BATAL' }> {
  if (!idTransaksi || !String(idTransaksi).trim()) {
    throw new Error('ID transaksi Jumat Berkah wajib diisi.');
  }

  await ensureSheetExists(SHEET_JUMAT_BERKAH, JUMAT_BERKAH_HEADERS);

  const targetId = String(idTransaksi).trim();
  const rows = await getSheetRows(SHEET_JUMAT_BERKAH, 'A2:J');

  let targetRowIndex = -1;
  let statusSekarang = '';
  let jenisLama = '';
  let uraianLama = '';
  let nominalLama = 0;

  for (let i = 0; i < rows.length; i++) {
    const rowId = String(rows[i][COL_TRANSAKSI.ID - 1] || '').trim();
    if (rowId === targetId) {
      targetRowIndex = i + 2;
      statusSekarang = String(rows[i][COL_TRANSAKSI.STATUS - 1] || '')
        .trim()
        .toUpperCase();
      jenisLama = String(rows[i][COL_TRANSAKSI.JENIS - 1] || '')
        .trim()
        .toUpperCase();
      uraianLama = String(rows[i][COL_TRANSAKSI.URAIAN - 1] || '').trim();
      nominalLama = Number(rows[i][COL_TRANSAKSI.NOMINAL - 1]) || 0;
      break;
    }
  }

  if (targetRowIndex === -1) {
    throw new Error(
      `Transaksi Jumat Berkah dengan ID "${targetId}" tidak ditemukan.`
    );
  }

  if (statusSekarang === 'BATAL') {
    throw new Error(
      `Transaksi Jumat Berkah dengan ID "${targetId}" sudah berstatus BATAL.`
    );
  }

  if (statusSekarang !== 'AKTIF') {
    throw new Error(
      `Transaksi Jumat Berkah dengan ID "${targetId}" tidak dapat dibatalkan.`
    );
  }

  const sekarangStr = formatTimestamp(new Date());

  await updateSheetRange(
    `'${SHEET_JUMAT_BERKAH}'!I${targetRowIndex}:J${targetRowIndex}`,
    [[sekarangStr, 'BATAL']]
  );

  await catatAuditLog(
    'BATAL_JUMAT_BERKAH',
    targetId,
    `Jumat Berkah dibatalkan. Jenis: ${jenisLama}. Nominal: Rp${nominalLama}. Uraian: "${uraianLama}".`,
    '',
    user
  );

  return {
    idTransaksi: targetId,
    status: 'BATAL',
  };
}

/**
 * Mengubah catatan transaksi Jumat Berkah yang masih AKTIF di sheet JUMAT_BERKAH.
 */
export async function editJumatBerkah(
  idTransaksi: string,
  data: TambahTransaksiInput,
  user?: AuthenticatedUser
): Promise<TransaksiItem> {
  if (!idTransaksi || !String(idTransaksi).trim()) {
    throw new Error('ID transaksi Jumat Berkah wajib diisi.');
  }
  if (!data || !data.tanggal) {
    throw new Error('Tanggal transaksi wajib diisi.');
  }

  const jenis = String(data.jenis || '').trim().toUpperCase();
  if (jenis !== 'MASUK' && jenis !== 'KELUAR') {
    throw new Error('Jenis transaksi harus MASUK atau KELUAR.');
  }

  const uraian = String(data.uraian || '').trim();
  if (!uraian) {
    throw new Error('Uraian transaksi wajib diisi.');
  }

  const nominal = Number(data.nominal);
  if (isNaN(nominal) || nominal <= 0) {
    throw new Error('Nominal harus berupa angka lebih dari 0.');
  }

  const tanggalDate = new Date(data.tanggal);
  if (isNaN(tanggalDate.getTime())) {
    throw new Error('Format tanggal transaksi tidak valid.');
  }

  await ensureSheetExists(SHEET_JUMAT_BERKAH, JUMAT_BERKAH_HEADERS);

  const targetId = String(idTransaksi).trim();
  const rows = await getSheetRows(SHEET_JUMAT_BERKAH, 'A2:J');

  let targetRowIndex = -1;
  let statusSekarang = '';
  let createdAtLama: any = '';
  let uraianLama = '';
  let nominalLama = 0;

  for (let i = 0; i < rows.length; i++) {
    const rowId = String(rows[i][COL_TRANSAKSI.ID - 1] || '').trim();
    if (rowId === targetId) {
      targetRowIndex = i + 2;
      statusSekarang = String(rows[i][COL_TRANSAKSI.STATUS - 1] || '')
        .trim()
        .toUpperCase();
      createdAtLama = rows[i][COL_TRANSAKSI.CREATED_AT - 1] || '';
      uraianLama = String(rows[i][COL_TRANSAKSI.URAIAN - 1] || '').trim();
      nominalLama = Number(rows[i][COL_TRANSAKSI.NOMINAL - 1]) || 0;
      break;
    }
  }

  if (targetRowIndex === -1) {
    throw new Error(
      `Transaksi Jumat Berkah dengan ID "${targetId}" tidak ditemukan.`
    );
  }

  if (statusSekarang !== 'AKTIF') {
    throw new Error(
      `Transaksi Jumat Berkah dengan ID "${targetId}" tidak dapat diedit karena berstatus ${statusSekarang}.`
    );
  }

  const parts = new Intl.DateTimeFormat('id-ID', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(tanggalDate);
  const y = parts.find((p) => p.type === 'year')?.value || '';
  const m = parts.find((p) => p.type === 'month')?.value || '';
  const periode = `${y}-${m}`;

  const keterangan = data.keterangan ? String(data.keterangan).trim() : '';
  const tanggalFormatStr = formatTanggal(tanggalDate);
  const sekarangStr = formatTimestamp(new Date());

  // Update kolom B..I (TANGGAL, JENIS, URAIAN, NOMINAL, KETERANGAN, PERIODE, CREATED_AT, UPDATED_AT)
  await updateSheetRange(
    `'${SHEET_JUMAT_BERKAH}'!B${targetRowIndex}:I${targetRowIndex}`,
    [
      [
        tanggalFormatStr,
        jenis,
        uraian,
        nominal,
        keterangan,
        periode,
        createdAtLama || sekarangStr,
        sekarangStr,
      ],
    ]
  );

  await catatAuditLog(
    'EDIT_JUMAT_BERKAH',
    targetId,
    `Jumat Berkah diperbarui: "${uraianLama}" (Rp${nominalLama}) -> ${jenis} "${uraian}" (Rp${nominal}). Periode: ${periode}`,
    '',
    user
  );

  return {
    idTransaksi: targetId,
    tanggal: tanggalFormatStr,
    rawTanggal: data.tanggal,
    jenis: jenis as 'MASUK' | 'KELUAR',
    uraian,
    nominal,
    keterangan,
    periode,
    createdAt: formatTimestamp(createdAtLama),
    updatedAt: sekarangStr,
    status: 'AKTIF',
    rowIndex: targetRowIndex,
  };
}
