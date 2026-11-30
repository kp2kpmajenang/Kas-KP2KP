'use client';

import {
  Home,
  FileText,
  HeartHandshake,
  LayoutGrid,
  Plus,
} from 'lucide-react';

export type NavTab =
  | 'beranda'
  | 'transaksi'
  | 'jumat_berkah'
  | 'menu'
  | 'analisis'
  | 'kelola'
  | 'akun';

interface BottomNavigationProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  isBendahara: boolean;
  onQuickAdd?: () => void;
}

export default function BottomNavigation({
  activeTab,
  onChangeTab,
  isBendahara,
  onQuickAdd,
}: BottomNavigationProps) {
  const isJumatTab = activeTab === 'jumat_berkah';
  const isMenuGroup =
    activeTab === 'menu' ||
    activeTab === 'analisis' ||
    activeTab === 'kelola' ||
    activeTab === 'akun';

  const getNavClass = (active: boolean, goldAccent = false) =>
    `relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[18px] py-1.5 px-1.5 text-[10.5px] leading-none transition-all duration-200 ${
      active
        ? goldAccent
          ? 'bg-[#C9A227]/18 font-bold text-[#7A5E0A]'
          : 'bg-[#134E4A]/10 font-bold text-[#134E4A]'
        : 'font-semibold text-[#4E6661] hover:text-[#134E4A]'
    }`;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] px-3.5 pt-2"
      style={{
        paddingBottom:
          'max(18px, calc(env(safe-area-inset-bottom, 0px) + 12px))',
      }}
    >
      <nav
        aria-label="Navigasi Utama"
        className="kas-glass-dock pointer-events-auto mx-auto flex max-w-md items-center justify-around gap-1 rounded-[28px] px-2 py-2"
      >
        {/* 1. Beranda */}
        <button
          type="button"
          onClick={() => onChangeTab('beranda')}
          className={getNavClass(activeTab === 'beranda')}
        >
          <Home
            className={`h-[19px] w-[19px] ${
              activeTab === 'beranda' ? 'stroke-[2.3]' : 'stroke-[1.8]'
            }`}
          />
          <span>Beranda</span>
        </button>

        {/* 2. Mutasi */}
        <button
          type="button"
          onClick={() => onChangeTab('transaksi')}
          className={getNavClass(activeTab === 'transaksi')}
        >
          <FileText
            className={`h-[19px] w-[19px] ${
              activeTab === 'transaksi' ? 'stroke-[2.3]' : 'stroke-[1.8]'
            }`}
          />
          <span>Mutasi</span>
        </button>

        {/* Tengah: Tombol Aksi Cepat (Bendahara) — Simetris 2 kiri, 2 kanan */}
        {isBendahara && onQuickAdd && (
          <button
            type="button"
            onClick={onQuickAdd}
            aria-label={
              isJumatTab ? 'Catat Jumat Berkah' : 'Catat Transaksi Kas'
            }
            title={
              isJumatTab ? 'Catat Jumat Berkah' : 'Catat Transaksi Kas'
            }
            className={`mx-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] text-white ring-1 ring-white/40 transition-all duration-200 hover:brightness-105 active:scale-95 ${
              isJumatTab
                ? 'bg-gradient-to-br from-[#9A7B1C] via-[#B48E22] to-[#D4AF37] shadow-[0_8px_18px_rgba(154,123,28,0.38)]'
                : 'bg-gradient-to-br from-[#134E4A] via-[#0F766E] to-[#1A8A7F] shadow-[0_8px_18px_rgba(19,78,74,0.34)]'
            }`}
          >
            <Plus className="h-5 w-5 stroke-[2.5]" />
          </button>
        )}

        {/* 3. Jumat Berkah */}
        <button
          type="button"
          onClick={() => onChangeTab('jumat_berkah')}
          title="Jumat Berkah"
          className={getNavClass(isJumatTab, true)}
        >
          <HeartHandshake
            className={`h-[19px] w-[19px] ${
              isJumatTab ? 'stroke-[2.3]' : 'stroke-[1.8]'
            }`}
          />
          <span>Jumat</span>
        </button>

        {/* 4. Menu Hub (Bento 2x2: Analisis, Kelola, Akun) */}
        <button
          type="button"
          onClick={() => onChangeTab('menu')}
          className={getNavClass(isMenuGroup)}
        >
          <LayoutGrid
            className={`h-[19px] w-[19px] ${
              isMenuGroup ? 'stroke-[2.3]' : 'stroke-[1.8]'
            }`}
          />
          <span>Menu</span>
        </button>
      </nav>
    </div>
  );
}
