import { APP_TIMEZONE } from '../google-sheets/constants';

const NAMA_BULAN = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const NAMA_BULAN_SINGKAT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const BULAN_MAP: Record<string, number> = {
  jan: 1,
  januari: 1,
  january: 1,
  feb: 2,
  februari: 2,
  february: 2,
  mar: 3,
  maret: 3,
  march: 3,
  apr: 4,
  april: 4,
  mei: 5,
  may: 5,
  jun: 6,
  juni: 6,
  june: 6,
  jul: 7,
  juli: 7,
  july: 7,
  agu: 8,
  agt: 8,
  aug: 8,
  agustus: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  okt: 10,
  oct: 10,
  oktober: 10,
  october: 10,
  nov: 11,
  november: 11,
  des: 12,
  dec: 12,
  desember: 12,
  december: 12,
};

interface ParsedDateParts {
  day: number;
  month: number; // 1-12
  year: number;
  hour?: string;
  minute?: string;
}

function parseFlexibleDate(
  value: string | number | Date | null | undefined
): ParsedDateParts | null {
  if (value === null || value === undefined || value === '') return null;

  // 1. Date object
  if (value instanceof Date) {
    if (isNaN(value.getTime())) return null;
    const parts = new Intl.DateTimeFormat('id-ID', {
      timeZone: APP_TIMEZONE,
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(value);
    const get = (t: string) => parts.find((p) => p.type === t)?.value || '';
    return {
      day: Number(get('day')),
      month: Number(get('month')),
      year: Number(get('year')),
      hour: get('hour').padStart(2, '0'),
      minute: get('minute').padStart(2, '0'),
    };
  }

  // 2. Google Sheets serial date number (epoch 1899-12-30)
  if (typeof value === 'number' && Number.isFinite(value)) {
    if (value > 20000 && value < 100000) {
      const wholeDays = Math.floor(value);
      const fracDay = value - wholeDays;
      const d = new Date(Date.UTC(1899, 11, 30) + wholeDays * 86400000);
      const totalMinutes = Math.round(fracDay * 24 * 60);
      const hh = Math.floor(totalMinutes / 60) % 24;
      const mm = totalMinutes % 60;
      return {
        day: d.getUTCDate(),
        month: d.getUTCMonth() + 1,
        year: d.getUTCFullYear(),
        hour: fracDay > 0 ? String(hh).padStart(2, '0') : undefined,
        minute: fracDay > 0 ? String(mm).padStart(2, '0') : undefined,
      };
    }
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : parseFlexibleDate(d);
  }

  const str = String(value).trim();
  if (!str) return null;

  // 3. String angka serial Sheets (misal "46070")
  if (/^\d{5}(\.\d+)?$/.test(str)) {
    return parseFlexibleDate(Number(str));
  }

  // 4. Format dd/MM/yyyy atau dd-MM-yyyy (dengan opsional jam HH:mm(:ss))
  const dmyMatch = str.match(
    /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::\d{2})?)?$/
  );
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return {
        day,
        month,
        year,
        hour: dmyMatch[4] ? dmyMatch[4].padStart(2, '0') : undefined,
        minute: dmyMatch[5] ? dmyMatch[5].padStart(2, '0') : undefined,
      };
    }
  }

  // 5. Format yyyy-MM-dd atau yyyy/MM/dd (dengan opsional T/spasi HH:mm)
  const ymdMatch = str.match(
    /^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2})(?::\d{2})?(?:\.\d+)?(Z|[+-]\d{2}:?\d{2})?)?$/
  );
  if (ymdMatch) {
    // Jika ada zona waktu eksplisit (ISO Z / offset), biarkan konversi ke Asia/Jakarta
    if (ymdMatch[6]) {
      const isoDate = new Date(str);
      if (!isNaN(isoDate.getTime())) return parseFlexibleDate(isoDate);
    }
    const year = Number(ymdMatch[1]);
    const month = Number(ymdMatch[2]);
    const day = Number(ymdMatch[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return {
        day,
        month,
        year,
        hour: ymdMatch[4] ? ymdMatch[4].padStart(2, '0') : undefined,
        minute: ymdMatch[5] ? ymdMatch[5].padStart(2, '0') : undefined,
      };
    }
  }

  // 6. Format teks Indonesia/Inggris: "17 Feb 2026" atau "17 Februari 2026, 14:30"
  const textMatch = str.match(
    /^(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::\d{2})?)?$/
  );
  if (textMatch) {
    const day = Number(textMatch[1]);
    const month = BULAN_MAP[textMatch[2].toLowerCase()];
    const year = Number(textMatch[3]);
    if (month && day >= 1 && day <= 31) {
      return {
        day,
        month,
        year,
        hour: textMatch[4] ? textMatch[4].padStart(2, '0') : undefined,
        minute: textMatch[5] ? textMatch[5].padStart(2, '0') : undefined,
      };
    }
  }

  // 7. Fallback JS Date parser
  const fallback = new Date(str);
  if (!isNaN(fallback.getTime())) {
    return parseFlexibleDate(fallback);
  }

  return null;
}

/**
 * Format tanggal konsisten ke "17 Feb 2026" (Asia/Jakarta)
 */
export function formatTanggal(
  value: string | number | Date | null | undefined
): string {
  if (value === null || value === undefined || value === '') return '';
  const parsed = parseFlexibleDate(value);
  if (!parsed) return String(value);

  const bulanSingkat = NAMA_BULAN_SINGKAT[parsed.month - 1] || String(parsed.month);
  return `${parsed.day} ${bulanSingkat} ${parsed.year}`;
}

/**
 * Format timestamp konsisten ke "17 Feb 2026, 14:30" (Asia/Jakarta)
 */
export function formatTimestamp(
  value: string | number | Date | null | undefined
): string {
  if (value === null || value === undefined || value === '') return '';
  const parsed = parseFlexibleDate(value);
  if (!parsed) return String(value);

  const bulanSingkat = NAMA_BULAN_SINGKAT[parsed.month - 1] || String(parsed.month);
  const datePart = `${parsed.day} ${bulanSingkat} ${parsed.year}`;

  if (parsed.hour !== undefined && parsed.minute !== undefined) {
    return `${datePart}, ${parsed.hour}:${parsed.minute}`;
  }
  return datePart;
}

/**
 * Format periode '2026-05' menjadi 'Mei 2026'
 */
export function formatPeriode(periode: string): string {
  if (!periode || !/^\d{4}-\d{2}$/.test(periode)) {
    return periode || '';
  }
  const [tahun, bulanStr] = periode.split('-');
  const bulanIndex = parseInt(bulanStr, 10) - 1;
  const namaBulan = NAMA_BULAN[bulanIndex] || bulanStr;
  return `${namaBulan} ${tahun}`;
}

/**
 * Mendapatkan string periode sebelumnya (format YYYY-MM).
 * Porting langsung dari Code.gs: getPeriodeSebelumnya()
 * Contoh: '2026-06' -> '2026-05', '2026-01' -> '2025-12'
 */
export function getPeriodeSebelumnya(periode: string): string {
  const parts = periode.split('-');
  let tahun = parseInt(parts[0], 10);
  let bulan = parseInt(parts[1], 10);

  bulan--;
  if (bulan < 1) {
    bulan = 12;
    tahun--;
  }

  return `${tahun}-${String(bulan).padStart(2, '0')}`;
}

/**
 * Mendapatkan periode saat ini dalam format YYYY-MM (Asia/Jakarta)
 */
export function getCurrentPeriode(): string {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('id-ID', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(now);

  const year = parts.find((p) => p.type === 'year')?.value || `${now.getFullYear()}`;
  const month =
    parts.find((p) => p.type === 'month')?.value ||
    `${now.getMonth() + 1}`.padStart(2, '0');

  return `${year}-${month}`;
}

/**
 * Format tanggal YYYYMMDD untuk ID Transaksi (Asia/Jakarta)
 */
export function formatDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat('id-ID', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value || '';
  const month = parts.find((p) => p.type === 'month')?.value || '';
  const day = parts.find((p) => p.type === 'day')?.value || '';

  return `${year}${month}${day}`;
}

/**
 * Format tanggal ke YYYY-MM-DD (untuk pre-fill <input type="date">)
 */
export function formatTanggalInput(
  value: string | number | Date | null | undefined
): string {
  const parsed = parseFlexibleDate(value);
  if (!parsed) return '';
  const m = String(parsed.month).padStart(2, '0');
  const d = String(parsed.day).padStart(2, '0');
  return `${parsed.year}-${m}-${d}`;
}

/**
 * Mengembalikan tanggal dalam format YYYY-MM-DD (untuk input type="date").
 * Client-safe: tidak mengimpor modul server.
 * Catatan: Selalu berikan Date eksplisit — jangan andalkan default parameter
 * agar tidak dipanggil saat prerender Next.js.
 */
export function formatTanggalLokal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
