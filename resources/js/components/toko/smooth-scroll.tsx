import { router } from '@inertiajs/react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { motion, useScroll, useSpring } from 'motion/react';
import {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';
import { gsap, kurangiGerak, ScrollTrigger } from '@/lib/gerak';

const LenisCtx = createContext<Lenis | null>(null);

export const useLenis = () => useContext(LenisCtx);

/**
 * Satu fungsi untuk scroll halus ke: angka (px), selector, atau elemen.
 * Memakai Lenis bila aktif, kalau tidak (reduced-motion) jatuh ke scroll bawaan browser.
 */
export function useGulir() {
    const lenis = useLenis();
    return useCallback(
        (target: number | string | HTMLElement, offset = 0) => {
            if (lenis) {
                lenis.scrollTo(target as never, { offset, duration: 1.1 });
                return;
            }
            if (typeof target === 'number') {
                window.scrollTo({ top: target + offset, behavior: 'smooth' });
                return;
            }
            const el =
                typeof target === 'string'
                    ? document.querySelector(target)
                    : target;
            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },
        [lenis],
    );
}

function ProgresGulir() {
    const { scrollYProgress } = useScroll();
    const skala = useSpring(scrollYProgress, {
        stiffness: 140,
        damping: 30,
        mass: 0.3,
    });
    return (
        <motion.div
            aria-hidden
            style={{ scaleX: skala }}
            className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-sw-merah to-sw-biru"
        />
    );
}

export default function SmoothScroll({ children }: { children: ReactNode }) {
    const [lenis, setLenis] = useState<Lenis | null>(null);

    useEffect(() => {
        if (kurangiGerak()) return;

        const l = new Lenis({
            lerp: 0.1,
            smoothWheel: true,
            // sentuhan tetap native: paling mulus & hemat baterai di HP/PWA
            syncTouch: false,
            // modal/dialog & area bertanda data-lenis-prevent scroll sendiri (admin: modal, sidebar)
            prevent: (node) =>
                node.closest?.(
                    '[data-lenis-prevent], [role="dialog"], [aria-modal="true"]',
                ) !== null,
        });

        // Sinkronkan Lenis <-> GSAP ScrollTrigger
        l.on('scroll', () => ScrollTrigger.update());
        const tick = (t: number) => l.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        // hitung ulang posisi trigger setelah halaman Inertia berganti
        const off = router.on('finish', () => {
            requestAnimationFrame(() => ScrollTrigger.refresh());
        });

        setLenis(l);
        return () => {
            off();
            gsap.ticker.remove(tick);
            l.destroy();
            setLenis(null);
        };
    }, []);

    return (
        <LenisCtx.Provider value={lenis}>
            <ProgresGulir />
            {children}
        </LenisCtx.Provider>
    );
}
