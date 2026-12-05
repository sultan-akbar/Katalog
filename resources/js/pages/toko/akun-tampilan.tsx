import { Head } from '@inertiajs/react';
import { Check, Moon, Smartphone, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { ReactNode } from 'react';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import type { Appearance } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';
import StoreLayout from '@/layouts/store-layout';

const PILIHAN: {
    nilai: Appearance;
    judul: string;
    teks: string;
    ikon: LucideIcon;
}[] = [
    {
        nilai: 'light',
        judul: 'Terang',
        teks: 'Tampilan cerah, cocok dipakai siang hari.',
        ikon: Sun,
    },
    {
        nilai: 'dark',
        judul: 'Gelap',
        teks: 'Lebih nyaman di mata saat malam hari.',
        ikon: Moon,
    },
    {
        nilai: 'system',
        judul: 'Ikuti perangkat',
        teks: 'Mengikuti pengaturan terang/gelap di HP Anda.',
        ikon: Smartphone,
    },
];

export default function AkunTampilan() {
    const { appearance, updateAppearance } = useAppearance();

    return (
        <>
            <Head title="Tampilan" />
            <div className="mx-auto max-w-xl space-y-3 p-4 md:py-8">
                <Muncul y={12}>
                    <p className="text-sm text-muted-foreground">
                        Pilih tema yang paling nyaman untuk Anda.
                    </p>
                </Muncul>
                <Daftar className="space-y-3">
                    {PILIHAN.map((p) => {
                        const Ikon = p.ikon;
                        const aktif = appearance === p.nilai;
                        return (
                            <Butir key={p.nilai}>
                                <motion.button
                                    whileTap={{ scale: 0.97 }}
                                    onClick={() => updateAppearance(p.nilai)}
                                    aria-pressed={aktif}
                                    className="relative flex w-full items-center gap-4 rounded-2xl bg-card p-4 text-left ring-1 ring-border/60 transition-shadow hover:shadow-md"
                                >
                                    {aktif && (
                                        <motion.span
                                            layoutId="bingkai-tema"
                                            transition={{
                                                type: 'spring',
                                                stiffness: 500,
                                                damping: 38,
                                            }}
                                            className="absolute inset-0 rounded-2xl border-2 border-sw-biru"
                                        />
                                    )}
                                    <span
                                        className={`relative flex size-11 items-center justify-center rounded-xl transition-colors ${aktif ? 'bg-sw-biru text-white' : 'bg-muted'}`}
                                    >
                                        <Ikon className="size-5" />
                                    </span>
                                    <span className="relative flex-1">
                                        <span className="block text-sm font-bold">
                                            {p.judul}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                            {p.teks}
                                        </span>
                                    </span>
                                    {aktif && (
                                        <motion.span
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{
                                                type: 'spring',
                                                stiffness: 500,
                                                damping: 20,
                                            }}
                                            className="relative"
                                        >
                                            <Check className="size-5 text-sw-biru" />
                                        </motion.span>
                                    )}
                                </motion.button>
                            </Butir>
                        );
                    })}
                </Daftar>
            </div>
        </>
    );
}

AkunTampilan.layout = (page: ReactNode) => (
    <StoreLayout header="judul" judul="Tampilan" kembali="/akun">
        {page}
    </StoreLayout>
);
