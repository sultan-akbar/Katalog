import { Link } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { PropsWithChildren } from 'react';
import Logo from '@/components/logo';

const POIN = [
    'Belanja cat dan perlengkapan langsung dari HP',
    'Pembayaran mudah lewat payment gateway',
    'Pantau status pesanan dan nomor resi',
];

export default function AuthMerek({ children }: PropsWithChildren) {
    return (
        <div className="min-h-dvh bg-muted/40 lg:grid lg:grid-cols-[1.05fr_1fr]">
            <aside className="relative overflow-hidden bg-gradient-to-br from-sw-navy via-sw-biru to-sw-merah px-6 pt-8 pb-16 text-white lg:flex lg:flex-col lg:justify-between lg:px-14 lg:py-12">
                <div className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-20 -left-10 size-56 rounded-full bg-sw-merah/40 blur-2xl" />

                <div className="relative flex items-center gap-3 lg:block">
                    <Link
                        href="/"
                        aria-label="Ke beranda"
                        className="inline-flex rounded-2xl bg-white p-2.5 shadow-lg lg:p-4"
                    >
                        <Logo varian="ikon" className="h-9 w-auto lg:hidden" />
                        <Logo
                            varian="penuh"
                            className="hidden h-24 w-auto lg:block"
                        />
                    </Link>
                    <div className="lg:hidden">
                        <div className="text-lg leading-tight font-extrabold">
                            PT SinergiWarna
                        </div>
                        <div className="text-[11px] tracking-[0.3em] text-white/80">
                            MAJU BERSAMA
                        </div>
                    </div>
                </div>

                <div className="relative hidden lg:block">
                    <h2 className="max-w-md text-4xl leading-tight font-extrabold">
                        Maju bersama dengan PT SinergiWarna.
                    </h2>
                    <ul className="mt-6 space-y-3">
                        {POIN.map((p) => (
                            <li
                                key={p}
                                className="flex items-center gap-3 text-white/90"
                            >
                                <CheckCircle2 className="size-5 shrink-0 text-white" />{' '}
                                {p}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="relative hidden text-xs text-white/70 lg:block">
                    © {new Date().getFullYear()} PT SinergiWarna
                </div>
            </aside>

            <main className="relative -mt-8 flex items-start justify-center px-4 pb-10 lg:mt-0 lg:items-center lg:p-12">
                <div className="w-full max-w-md rounded-3xl bg-card p-6 shadow-xl ring-1 ring-border/60 sm:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
