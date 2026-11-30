'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * /jumat-berkah -> redirect ke /dashboard dengan tab jumat_berkah aktif.
 */
export default function JumatBerkahPage() {
  const router = useRouter();

  useEffect(() => {
    sessionStorage.setItem('dashboard_tab', 'jumat_berkah');
    router.replace('/dashboard');
  }, [router]);

  return null;
}
