'use client';

import { useEffect, useState } from 'react';
import {
  ChevronRight,
  Download,
  LogOut,
  PieChart,
  Shield,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import ProfileAvatar from '@/components/ProfileAvatar';
import RoleBadge from '@/components/RoleBadge';
import { NavTab } from '@/components/BottomNavigation';

interface MenuTabProps {
  currentUser: {
    username: string;
    nama: string;
    roles: string[];
  } | null;
  isBendahara: boolean;
  isSuperAdmin: boolean;
  loggingOut: boolean;
  onChangeTab: (tab: NavTab) => void;
  onOpenSaldoModal: () => void;
  onOpenInstallGuide: () => void;
  onRequestLogout: () => void;
}

export default function MenuTab({
  currentUser,
  isBendahara,
  isSuperAdmin,
  loggingOut,
  onChangeTab,
  onOpenSaldoModal,
  onOpenInstallGuide,
  onRequestLogout,
}: MenuTabProps) {
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <div className="space-y-4">
      <div className="px-0.5">
        <h1 className="text-[19px] font-bold leading-tight text-[#143632]">
          Menu Lainnya
        </h1>
        <p className="mt-0.5 text-[11.5px] text-[#4E6661]">
          Analisis, pengaturan sistem, dan profil akun Anda
        </p>
      </div>

      {/* KARTU PROFIL RINGKAS (.kas-glass-emerald) */}
      <button
        type="button"
        onClick={() => onChangeTab('akun')}
        className="kas-glass-emerald group flex w-full items-center gap-3.5 rounded-[22px] p-4 text-left transition-all hover:brightness-[0.99] active:scale-[0.995]"
      >
        <ProfileAvatar
          name={currentUser?.nama || currentUser?.username || 'KP'}
          size="md"
        />

        <div className="min-w-0 flex-1">
          <div className="truncate text-[14.5px] font-bold leading-snug text-[#143632]">
            {currentUser?.nama || 'Pegawai KP2KP'}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[#4E6661]">
              {currentUser?.username || '-'}
            </span>
            <RoleBadge roles={currentUser?.roles || []} />
          </div>
        </div>

        <div className="kas-glass-orb flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#4E6661] transition-transform group-hover:translate-x-0.5">
          <ChevronRight className="h-4 w-4" />
        </div>
      </button>

      {/* GRID 2x2 BENTO KACA (DESIGN.md Pattern 4) */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* 1. Analisis Kas */}
        <button
          type="button"
          onClick={() => onChangeTab('analisis')}
          className="kas-glass-clear group flex flex-col items-start rounded-[18px] p-3.5 text-left transition-all hover:bg-white/65 active:scale-[0.985]"
        >
          <div className="kas-glass-orb flex h-9 w-9 items-center justify-center rounded-full text-[#0F766E]">
            <PieChart className="h-4 w-4" />
          </div>
          <div className="mt-3 text-[13px] font-bold text-[#143632]">
            Analisis Kas
          </div>
          <div className="mt-0.5 text-[11px] leading-snug text-[#4E6661]">
            Grafik tahunan & proporsi arus kas
          </div>
        </button>

        {/* 2. Kelola Sistem (Super Admin) / Saldo Awal (Bendahara) / Profil (User) */}
        {isSuperAdmin ? (
          <button
            type="button"
            onClick={() => onChangeTab('kelola')}
            className="kas-glass-clear group flex flex-col items-start rounded-[18px] p-3.5 text-left transition-all hover:bg-white/65 active:scale-[0.985]"
          >
            <div className="kas-glass-orb flex h-9 w-9 items-center justify-center rounded-full text-[#9A7B1C]">
              <Shield className="h-4 w-4" />
            </div>
            <div className="mt-3 text-[13px] font-bold text-[#143632]">
              Kelola Sistem
            </div>
            <div className="mt-0.5 text-[11px] leading-snug text-[#4E6661]">
              Manajemen user & audit aktivitas
            </div>
          </button>
        ) : isBendahara ? (
          <button
            type="button"
            onClick={onOpenSaldoModal}
            className="kas-glass-clear group flex flex-col items-start rounded-[18px] p-3.5 text-left transition-all hover:bg-white/65 active:scale-[0.985]"
          >
            <div className="kas-glass-orb flex h-9 w-9 items-center justify-center rounded-full text-[#9A7B1C]">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div className="mt-3 text-[13px] font-bold text-[#143632]">
              Saldo Awal
            </div>
            <div className="mt-0.5 text-[11px] leading-snug text-[#4E6661]">
              Atur saldo awal periode berjalan
            </div>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onChangeTab('akun')}
            className="kas-glass-clear group flex flex-col items-start rounded-[18px] p-3.5 text-left transition-all hover:bg-white/65 active:scale-[0.985]"
          >
            <div className="kas-glass-orb flex h-9 w-9 items-center justify-center rounded-full text-[#0F766E]">
              <User className="h-4 w-4" />
            </div>
            <div className="mt-3 text-[13px] font-bold text-[#143632]">
              Profil Akun
            </div>
            <div className="mt-0.5 text-[11px] leading-snug text-[#4E6661]">
              Detail pengguna & status sesi
            </div>
          </button>
        )}

        {/* 3. Pasang Aplikasi (PWA) */}
        <button
          type="button"
          onClick={onOpenInstallGuide}
          className="kas-glass-clear group flex flex-col items-start rounded-[18px] p-3.5 text-left transition-all hover:bg-white/65 active:scale-[0.985]"
        >
          <div className="kas-glass-orb flex h-9 w-9 items-center justify-center rounded-full text-[#9A7B1C]">
            <Download className="h-4 w-4" />
          </div>
          <div className="mt-3 text-[13px] font-bold text-[#143632]">
            Pasang Aplikasi
          </div>
          <div className="mt-0.5 text-[11px] leading-snug text-[#4E6661]">
            Tambahkan ke layar utama HP
          </div>
        </button>

        {/* 4. Keluar Akun */}
        <button
          type="button"
          onClick={onRequestLogout}
          disabled={loggingOut}
          className="kas-glass-clear group flex flex-col items-start rounded-[18px] p-3.5 text-left transition-all hover:bg-[#9F3542]/8 active:scale-[0.985] disabled:opacity-60"
        >
          <div className="kas-glass-orb flex h-9 w-9 items-center justify-center rounded-full text-[#9F3542]">
            <LogOut className="h-4 w-4" />
          </div>
          <div className="mt-3 text-[13px] font-bold text-[#9F3542]">
            {loggingOut ? 'Keluar...' : 'Keluar Akun'}
          </div>
          <div className="mt-0.5 text-[11px] leading-snug text-[#9F3542]/75">
            Akhiri sesi akun saat ini
          </div>
        </button>
      </div>

      {/* COPYRIGHT */}
      <div className="pt-2 text-center">
        <div className="text-[11.5px] font-semibold text-[#143632]">
          © {currentYear} · KAS KP2KP Majenang
        </div>
        <div className="mt-0.5 text-[11px] text-[#4E6661]">
          Sistem Pengelolaan Keuangan Internal
        </div>
      </div>
    </div>
  );
}
