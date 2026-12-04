import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ChevronRight,
    Download,
    FileText,
    LayoutDashboard,
    LogOut,
    MapPin,
    MessageCircle,
    Moon,
    Package,
    ShieldCheck,
    UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { ReactNode } from 'react';
import FooterToko from '@/components/toko/footer-toko';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import { GayaHias } from '@/components/toko/hias';
import type { TokoInfo } from '@/components/toko/tipe';
import { usePwaInstall } from '@/hooks/use-pwa-install';
import StoreLayout from '@/layouts/store-layout';
import { nomorWa } from '@/lib/format';

type Pengguna = { name: string; email: string; peran: string } | null;

function Baris({
    ikon: Ikon,
    label,
    href,
    onClick,
    segera,
    merah,
    warna = 'bg-sw-biru/10 text-sw-biru',
}: {
    ikon: LucideIcon;
    label: string;
    href?: string;
    onClick?: () => void;
    segera?: boolean;
    merah?: boolean;
    warna?: string;
}) {
    const isi = (
        <>
            <span
                className={`flex size-9 items-center justify-center rounded-xl transition duration-300 group-hover:scale-110 group-hover:-rotate-6 ${merah ? 'bg-sw-merah/10 text-sw-merah' : warna}`}
            >
                <Ikon className="size-[18px]" />
            </span>
            <span
                className={`flex-1 text-left text-sm font-medium ${merah ? 'text-sw-merah' : ''}`}
            >
                {label}
            </span>
            {segera ? (
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                    Segera
                </span>
            ) : (
                !merah && (
                    <ChevronRight className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1" />
                )
            )}
        </>
    );
    const cls =
        'group relative flex w-full items-center gap-3 px-4 py-3 transition-colors duration-200 hover:bg-muted/60 active:bg-muted';
    if (segera)
        return (
            <div aria-disabled className={`${cls} opacity-60`}>
                {isi}
            </div>
        );
    if (href)
        return (
            <Link href={href} className={cls}>
                {isi}
            </Link>
        );
    return (
        <button onClick={onClick} className={cls}>
            {isi}
        </button>
    );
}

function Grup({ judul, children }: { judul: string; children: ReactNode }) {
    return (
        <section>
            <h2 className="mb-1.5 px-1 text-xs font-bold text-muted-foreground">
                {judul}
            </h2>
            <div className="divide-y overflow-hidden rounded-2xl border bg-card shadow-sm">
                {children}
            </div>
        </section>
    );
}

/* pintasan besar untuk tiga hal yang paling sering dibuka */
function Pintasan({
    ikon: Ikon,
    label,
    href,
    warna,
}: {
    ikon: LucideIcon;
    label: string;
    href: string;
    warna: string;
}) {
    return (
        <Link
            href={href}
            className="group flex h-full flex-col items-center gap-2 rounded-2xl border bg-card p-3.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_22px_-12px_rgba(15,42,92,0.45)] active:scale-95"
        >
            <span
                className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md transition duration-300 group-hover:scale-110 group-hover:-rotate-6 ${warna}`}
            >
                <Ikon className="size-6" />
            </span>
            <span className="text-xs font-bold">{label}</span>
        </Link>
    );
}

export default function Akun({
    halaman,
}: {
    halaman: { slug: string; judul: string }[];
}) {
    const { auth, toko } = usePage<{
        auth: { user: Pengguna };
        toko: TokoInfo | null;
    }>().props;
    const user = auth.user;
    const { bisaPasang, pasang } = usePwaInstall();
    const wa = toko?.whatsapp ? nomorWa(toko.whatsapp) : '';
    const inisial = user
        ? user.name
              .split(' ')
              .map((s) => s[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()
        : '';

    return (
        <>
            <Head title="Akun" />
            <GayaHias />
            <div className="mx-auto max-w-xl space-y-4 p-4 md:max-w-2xl md:py-8">
                {user ? (
                    <Muncul y={20}>
                        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sw-navy via-sw-biru to-sw-merah p-5 text-white shadow-lg shadow-sw-navy/25 md:p-7">
                            <div
                                aria-hidden
                                className="absolute -top-8 -right-8 size-36 rounded-full bg-white/10"
                            />
                            <div
                                aria-hidden
                                className="absolute -bottom-12 left-1/4 size-28 rounded-full bg-sw-merah/40 blur-2xl"
                            />
                            <div className="relative flex items-center gap-4">
                                <div className="relative">
                                    <span
                                        aria-hidden
                                        className="hs-denyut absolute inset-0 rounded-full bg-white/60"
                                    />
                                    <motion.div
                                        initial={{ scale: 0.6, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{
                                            type: 'spring',
                                            stiffness: 300,
                                            damping: 18,
                                            delay: 0.1,
                                        }}
                                        className="relative flex size-16 items-center justify-center rounded-full bg-white text-xl font-extrabold text-sw-merah shadow-lg ring-4 ring-white/30 md:size-20 md:text-2xl"
                                    >
                                        {inisial}
                                    </motion.div>
                                </div>
                                <div className="min-w-0">
                                    <div className="truncate text-lg font-extrabold tracking-tight md:text-2xl">
                                        {user.name}
                                    </div>
                                    <div className="truncate text-sm text-white/80 md:text-base">
                                        {user.email}
                                    </div>
                                    {user.peran !== 'pelanggan' && (
                                        <span className="mt-1.5 inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold capitalize backdrop-blur">
                                            {user.peran}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </Muncul>
                ) : (
                    <Muncul y={20}>
                        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sw-navy via-sw-biru to-sw-merah p-6 text-white shadow-lg shadow-sw-navy/25 md:p-8">
                            <div
                                aria-hidden
                                className="absolute -top-8 -right-8 size-36 rounded-full bg-white/10"
                            />
                            <span
                                aria-hidden
                                className="hs-goyang absolute top-6 right-6 size-3.5 rounded-full bg-sw-merah shadow-lg"
                            />
                            <span
                                aria-hidden
                                className="absolute right-16 bottom-6 size-2.5 rounded-full bg-white/60"
                            />
                            <div className="relative">
                                <div className="text-xl leading-tight font-extrabold tracking-tight md:text-3xl">
                                    Masuk untuk belanja lebih cepat
                                </div>
                                <p className="mt-1.5 max-w-xs text-sm text-white/85 md:max-w-md md:text-base">
                                    Lihat pesanan, simpan alamat, dan checkout
                                    tanpa isi ulang data.
                                </p>
                                <div className="mt-5 flex gap-2 md:max-w-sm">
                                    <Link
                                        href="/login"
                                        className="flex h-11 flex-1 items-center justify-center rounded-full bg-white text-sm font-bold text-sw-merah shadow-lg transition hover:-translate-y-0.5 active:scale-95"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="flex h-11 flex-1 items-center justify-center rounded-full border border-white/60 text-sm font-bold transition hover:bg-white/15 active:scale-95"
                                    >
                                        Daftar
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </Muncul>
                )}

                {user && (
                    <Daftar className="grid grid-cols-3 gap-2.5 md:gap-4">
                        <Butir className="h-full">
                            <Pintasan
                                ikon={Package}
                                label="Pesanan"
                                href="/pesanan-saya"
                                warna="from-sw-merah to-sw-merah-tua"
                            />
                        </Butir>
                        <Butir className="h-full">
                            <Pintasan
                                ikon={MapPin}
                                label="Alamat"
                                href="/akun/alamat"
                                warna="from-sw-biru to-sw-navy"
                            />
                        </Butir>
                        <Butir className="h-full">
                            <Pintasan
                                ikon={UserRound}
                                label="Profil"
                                href="/akun/profil"
                                warna="from-sw-merah-tua to-sw-navy"
                            />
                        </Butir>
                    </Daftar>
                )}

                {bisaPasang && (
                    <Muncul>
                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={pasang}
                            className="group relative flex w-full items-center gap-3.5 overflow-hidden rounded-2xl border bg-card p-4 text-left shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
                        >
                            <span
                                aria-hidden
                                className="absolute -top-6 -left-6 size-20 rounded-full bg-sw-merah/10 transition-transform duration-700 group-hover:scale-[6]"
                            />
                            <span className="relative flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sw-merah to-sw-merah-tua text-white shadow-md">
                                <Download className="size-5 transition-transform duration-300 group-hover:translate-y-0.5" />
                            </span>
                            <span className="relative flex-1">
                                <span className="block text-sm font-bold">
                                    Pasang di layar utama
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    Buka toko lebih cepat seperti aplikasi.
                                </span>
                            </span>
                            <ChevronRight className="relative size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1" />
                        </motion.button>
                    </Muncul>
                )}

                {user && (
                    <Muncul>
                        <Grup judul="Pengaturan akun">
                            <Baris
                                ikon={ShieldCheck}
                                label="Keamanan"
                                href="/akun/keamanan"
                                warna="bg-sw-merah/10 text-sw-merah"
                            />
                            <Baris
                                ikon={Moon}
                                label="Tampilan"
                                href="/akun/tampilan"
                            />
                            {user.peran !== 'pelanggan' && (
                                <Baris
                                    ikon={LayoutDashboard}
                                    label="Dashboard admin"
                                    href="/admin"
                                    warna="bg-sw-merah/10 text-sw-merah"
                                />
                            )}
                        </Grup>
                    </Muncul>
                )}

                <Muncul>
                    <Grup judul="Bantuan dan informasi">
                        {wa && (
                            <a
                                href={`https://wa.me/${wa}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex w-full items-center gap-3 px-4 py-3 transition-colors duration-200 hover:bg-emerald-500/5 active:bg-muted"
                            >
                                <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 transition duration-300 group-hover:scale-110 group-hover:-rotate-6">
                                    <MessageCircle className="size-[18px]" />
                                </span>
                                <span className="flex-1 text-sm font-medium">
                                    Hubungi lewat WhatsApp
                                </span>
                                <ChevronRight className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1" />
                            </a>
                        )}
                        {halaman.map((h) => (
                            <Baris
                                key={h.slug}
                                ikon={FileText}
                                label={h.judul}
                                href={`/halaman/${h.slug}`}
                            />
                        ))}
                        {user && (
                            <Baris
                                ikon={LogOut}
                                label="Keluar"
                                merah
                                onClick={() => router.post('/logout')}
                            />
                        )}
                    </Grup>
                </Muncul>
            </div>
            <FooterToko />
        </>
    );
}

Akun.layout = (page: ReactNode) => (
    <StoreLayout header="judul" judul="Akun" kembali="/">
        {page}
    </StoreLayout>
);
