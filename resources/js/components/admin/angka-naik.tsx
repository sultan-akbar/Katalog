import { useRef } from 'react';
import { gsap, kurangiGerak, useGSAP } from '@/lib/gerak';

/** Angka yang menghitung naik saat masuk layar (GSAP + ScrollTrigger). */
export default function AngkaNaik({
    nilai,
    format = (n: number) => Math.round(n).toLocaleString('id-ID'),
    className,
}: {
    nilai: number;
    format?: (n: number) => string;
    className?: string;
}) {
    const el = useRef<HTMLSpanElement>(null);

    useGSAP(
        () => {
            const node = el.current;
            if (!node) return;
            if (kurangiGerak()) {
                node.textContent = format(nilai);
                return;
            }
            const o = { v: 0 };
            gsap.to(o, {
                v: nilai,
                duration: 1.4,
                ease: 'power2.out',
                scrollTrigger: { trigger: node, start: 'top 95%', once: true },
                onUpdate: () => {
                    node.textContent = format(o.v);
                },
                onComplete: () => {
                    node.textContent = format(nilai);
                },
            });
        },
        { dependencies: [nilai] },
    );

    return (
        <span ref={el} className={`tabular-nums ${className ?? ''}`}>
            {format(nilai)}
        </span>
    );
}
