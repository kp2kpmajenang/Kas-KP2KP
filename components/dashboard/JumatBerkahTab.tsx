'use client';

import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  HeartHandshake,
  Search,
  X,
} from 'lucide-react';
import TransactionCard from '@/components/TransactionCard';
import TransactionTable from '@/components/TransactionTable';
import EmptyState from '@/components/EmptyState';
import { formatRupiah } from '@/lib/utils/format';
import { TransaksiItem } from '@/lib/finance/transactions';
import { JumatBerkahSummary } from '@/lib/finance/jumat-berkah';

interface JumatBerkahTabProps {
  transactions: TransaksiItem[];
  summary: JumatBerkahSummary | null;
  loading: boolean;
  selectedPeriodLabel: string;
  scope: 'periode' | 'semua';
  onScopeChange: (scope: 'periode' | 'semua') => void;
  isBendahara: boolean;
  onOpenJbModal: (type: 'MASUK' | 'KELUAR') => void;
  onCancelJbTransaction: (tx: TransaksiItem) => void;
}

export default function JumatBerkahTab({
  transactions,
  summary,
  loading,
  selectedPeriodLabel,
  scope,
  onScopeChange,
  isBendahara,
  onOpenJbModal,
  onCancelJbTransaction,
}: JumatBerkahTabProps) {
  const [hideBalance, setHideBalance] = useState(false);
  const [searchKw, setSearchKw] = useState('');
  const [filterJenis, setFilterJenis] = useState<'SEMUA' | 'MASUK' | 'KELUAR'>(
    'SEMUA'
  );

  const saldoTotal = summary?.saldoTotal || 0;
  const totalMasuk =
    scope === 'semua'
      ? summary?.totalMasukSemua || 0
      : summary?.totalMasukPeriode || 0;
  const totalKeluar =
    scope === 'semua'
      ? summary?.totalKeluarSemua || 0
      : summary?.totalKeluarPeriode || 0;

  const filtered = transactions.filter((tx) => {
    const kw = searchKw.trim().toLowerCase();
    const matchKw =
      !kw ||
      tx.uraian.toLowerCase().includes(kw) ||
      tx.idTransaksi.toLowerCase().includes(kw) ||
      (tx.keterangan || '').toLowerCase().includes(kw);

    const matchJenis = filterJenis === 'SEMUA' || tx.jenis === filterJenis;
    return matchKw && matchJenis;
  });

  return (
    <div className="space-y-4">
      {/* 1. HERO CARD EMAS KHUSUS JUMAT BERKAH (.kas-glass-hero-gold) */}
      <section className="kas-glass-hero-gold relative overflow-hidden rounded-[24px] p-5 text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#FFF8D6]">
              <HeartHandshake className="h-3 w-3" />
              <span>Jumat Berkah · Buku Terpisah</span>
            </div>

            <div className="mt-2.5 text-[11.5px] font-medium text-white/80">
              Saldo Dana Terkumpul
            </div>

            <div className="kas-num mt-0.5 text-[26px] font-bold leading-tight text-white sm:text-[28px]">
              {hideBalance ? 'Rp ••••••••' : formatRupiah(saldoTotal)}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setHideBalance((prev) => !prev)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/12 text-white transition-colors hover:bg-white/20"
            aria-label={hideBalance ? 'Tampilkan Saldo' : 'Sembunyikan Saldo'}
          >
            {hideBalance ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Sub-metrik Donasi & Penyaluran */}
        <div className="mt-4 grid grid-cols-2 divide-x divide-white/20 border-t border-white/20 pt-3.5">
          <div className="pr-3">
            <div className="flex items-center gap-1 text-[11px] font-medium text-white/80">
              <ArrowDownLeft className="h-3.5 w-3.5 text-[#B6F7D8]" />
              <span>Donasi Masuk</span>
            </div>
            <div className="kas-num mt-0.5 text-[13.5px] font-semibold text-[#B6F7D8]">
              {hideBalance ? 'Rp ••••••' : formatRupiah(totalMasuk)}
            </div>
          </div>

          <div className="pl-3.5">
            <div className="flex items-center gap-1 text-[11px] font-medium text-white/80">
              <ArrowUpRight className="h-3.5 w-3.5 text-[#FFD0D8]" />
              <span>Penyaluran</span>
            </div>
            <div className="kas-num mt-0.5 text-[13.5px] font-semibold text-[#FFD0D8]">
              {hideBalance ? 'Rp ••••••' : formatRupiah(totalKeluar)}
            </div>
          </div>
        </div>

        {/* Aksi Cepat Bendahara */}
        {isBendahara && (
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/20 pt-3.5">
            <button
              type="button"
              onClick={() => onOpenJbModal('MASUK')}
              className="flex items-center justify-center gap-1.5 rounded-[14px] border border-white/22 bg-white/14 px-3 py-2 text-[12px] font-semibold text-white transition-all hover:bg-white/22 active:scale-[0.98]"
            >
              <ArrowDownLeft className="h-3.5 w-3.5 text-[#B6F7D8]" />
              <span>Catat Donasi</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenJbModal('KELUAR')}
              className="flex items-center justify-center gap-1.5 rounded-[14px] border border-white/22 bg-white/14 px-3 py-2 text-[12px] font-semibold text-white transition-all hover:bg-white/22 active:scale-[0.98]"
            >
              <ArrowUpRight className="h-3.5 w-3.5 text-[#FFD0D8]" />
              <span>Catat Penyaluran</span>
            </button>
          </div>
        )}

        {/* Catatan pemisahan 1 baris halus */}
        <div className="mt-3 text-[10.5px] text-white/70">
          Kode transaksi JB · Tidak digabung ke saldo Kas Utama di Beranda
        </div>
      </section>

      {/* 2. FILTER RINGKAS (1 Search + 1 Segmented) */}
      <div className="space-y-2.5">
        <div className="kas-glass-clear relative flex items-center rounded-[16px] px-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#4E6661]" />
          <input
            type="text"
            placeholder="Cari catatan atau ID JB..."
            value={searchKw}
            onChange={(e) => setSearchKw(e.target.value)}
            className="h-10 w-full bg-transparent px-2.5 text-[13px] text-[#143632] outline-none placeholder:text-[#4E6661]/60"
          />
          {searchKw && (
            <button
              type="button"
              onClick={() => setSearchKw('')}
              aria-label="Hapus pencarian"
              className="rounded-full p-1 text-[#4E6661] hover:bg-white/60 hover:text-[#143632]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="kas-glass-clear grid grid-cols-3 gap-1 rounded-[16px] p-1">
          {(
            [
              { value: 'SEMUA', label: 'Semua' },
              { value: 'MASUK', label: 'Donasi Masuk' },
              { value: 'KELUAR', label: 'Penyaluran' },
            ] as const
          ).map((item) => {
            const active = filterJenis === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilterJenis(item.value)}
                className={`rounded-[12px] py-1.5 text-[12px] transition-all ${
                  active
                    ? 'bg-[#9A7B1C] font-semibold text-white shadow-sm'
                    : 'font-medium text-[#4E6661] hover:text-[#143632]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. RIWAYAT JUMAT BERKAH (.kas-glass-soft) */}
      <section className="kas-glass-soft rounded-[22px] p-4">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[13.5px] font-bold text-[#143632]">
              Riwayat Jumat Berkah
            </h2>
            <p className="text-[11px] text-[#4E6661]">
              {filtered.length} catatan ·{' '}
              {scope === 'semua' ? 'Semua waktu' : selectedPeriodLabel}
            </p>
          </div>

          {/* Pill kecil ganti Periode / Semua */}
          <div className="inline-flex rounded-full bg-[#143632]/6 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => onScopeChange('periode')}
              className={`rounded-full px-2.5 py-1 transition-all ${
                scope === 'periode'
                  ? 'bg-white font-semibold text-[#143632] shadow-xs'
                  : 'font-medium text-[#4E6661]'
              }`}
            >
              Periode
            </button>
            <button
              type="button"
              onClick={() => onScopeChange('semua')}
              className={`rounded-full px-2.5 py-1 transition-all ${
                scope === 'semua'
                  ? 'bg-white font-semibold text-[#143632] shadow-xs'
                  : 'font-medium text-[#4E6661]'
              }`}
            >
              Semua
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-2.5 py-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center gap-3 py-1.5 animate-pulse"
              >
                <div className="h-9 w-9 shrink-0 rounded-full bg-[#143632]/10" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-2/3 rounded-md bg-[#143632]/10" />
                  <div className="h-2.5 w-1/3 rounded-md bg-[#143632]/8" />
                </div>
                <div className="h-3.5 w-20 rounded-md bg-[#143632]/10" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="pt-2">
            <EmptyState
              title="Belum ada catatan Jumat Berkah"
              description={
                scope === 'periode'
                  ? 'Belum ada catatan pada periode ini. Ketuk "Semua" atau catat transaksi baru.'
                  : 'Belum ada catatan donasi atau penyaluran Jumat Berkah.'
              }
            />
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#143632]/8 sm:hidden">
              {filtered.map((tx) => (
                <TransactionCard
                  key={tx.idTransaksi}
                  transaction={tx}
                  isBendahara={isBendahara}
                  onCancel={onCancelJbTransaction}
                />
              ))}
            </div>

            <div className="hidden sm:block">
              <TransactionTable
                transactions={filtered}
                isBendahara={isBendahara}
                onCancel={onCancelJbTransaction}
              />
            </div>
          </>
        )}
      </section>
    </div>
  );
}
