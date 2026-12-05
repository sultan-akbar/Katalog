import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Daftarkan plugin sekali saja (aman untuk SSR)
if (typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export { gsap, ScrollTrigger, useGSAP };

/** true bila pengguna meminta animasi dikurangi (aksesibilitas) */
export const kurangiGerak = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** kurva easing halus yang dipakai di seluruh toko */
export const EASE = [0.22, 1, 0.36, 1] as const;
