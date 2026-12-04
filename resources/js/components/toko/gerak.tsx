import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { EASE } from '@/lib/gerak';

/** Muncul saat masuk layar (fade + naik). Sekali saja. */
export function Muncul({
    children,
    className,
    delay = 0,
    y = 24,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
    y?: number;
}) {
    const kurang = useReducedMotion();
    return (
        <motion.div
            className={className}
            initial={kurang ? false : { opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            transition={{ duration: 0.6, ease: EASE, delay }}
        >
            {children}
        </motion.div>
    );
}

/** Wadah stagger: anak-anaknya (<Butir>) muncul berurutan. */
export function Daftar({
    children,
    className,
    jeda = 0.07,
}: {
    children: ReactNode;
    className?: string;
    jeda?: number;
}) {
    const kurang = useReducedMotion();
    return (
        <motion.div
            className={className}
            initial={kurang ? 'show' : 'hidden'}
            whileInView="show"
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            variants={{
                hidden: {},
                show: { transition: { staggerChildren: jeda } },
            }}
        >
            {children}
        </motion.div>
    );
}

export function Butir({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <motion.div
            className={className}
            variants={{
                hidden: { opacity: 0, y: 20, scale: 0.98 },
                show: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { duration: 0.5, ease: EASE },
                },
            }}
        >
            {children}
        </motion.div>
    );
}
