import { Link, router, usePage } from '@inertiajs/react';
import {
    ChevronLeft,
    Home,
    Search,
    ShoppingCart,
    Store,
    User,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { FormEvent, PropsWithChildren, useState } from 'react';
import Logo from '@/components/logo';
import IkonKeranjang from '@/components/toko/ikon-keranjang';
import { useKeranjang } from '@/lib/keranjang';

type NavItem = {
    href: string;
    label: string;
    ikon: LucideIcon;
    cocok: (url: string) => boolean;
};

const NAV: NavItem[] = [
    {
        href: '/',
        label: 'Beranda',
        ikon: Home,
        cocok: (u) => u === '/' || u.startsWith('/?'),
    },
    {
        href: '/shop',
        label: 'Shop',
        ikon: Store,
        cocok: (u) => u.startsWith('/shop') || u.startsWith('/produk'),
    },
    {
        href: '/keranjang',
        label: 'Keranjang',
        ikon: ShoppingCart,
        cocok: (u) => u.startsWith('/keranjang'),
    },
    {
        href: '/akun',
        label: 'Akun',
        ikon: User,
        cocok: (u) => u.startsWith('/akun') || u.startsWith('/pesanan-saya'),
    },
];

type Props = PropsWithChildren<{
    header?: 'cari' | 'judul' | 'tidak';
    judul?: string;
    kembali?: string;
    nav?: boolean;
}>;

function Merek({ teks = true }: { teks?: boolean }) {
    return (
        <Link
            href="/"
            aria-label="SinergiWarna"
            className="flex items-center gap-2"
        >
            <Logo varian="ikon" className="h-8 w-auto" />
            {teks && (
                <span className="text-lg font-extrabold tracking-tight">
                    <span className="text-sw-navy dark:text-white">
                        Sinergi
                    </span>
                    <span className="text-sw-merah">Warna</span>
                </span>
            )}
        </Link>
    );
}

const Garis = () => (
    <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-sw-merah to-sw-biru" />
);

export default function StoreLayout({
    header = 'judul',
    judul,
    kembali,
    nav = true,
    children,
}: Props) {
    const { url } = usePage();
    const { total } = useKeranjang();
    const [q, setQ] = useState('');

    const cari = (e: FormEvent) => {
        e.preventDefault();
        router.get('/shop', q.trim() ? { q: q.trim() } : {});
    };
    const balik = () => {
        if (window.history.length > 1) window.history.back();
        else router.visit('/');
    };

    return (
        <div className="min-h-dvh bg-muted/40 text-foreground">
            {/* Header desktop */}
            <header className="sticky top-0 z-40 hidden h-16 border-b bg-background/95 backdrop-blur md:block">
                <Garis />
                <div className="mx-auto flex h-full max-w-6xl items-center gap-6 px-6">
                    <Merek />
                    <nav className="flex gap-1">
                        {NAV.filter((n) => n.href !== '/keranjang').map((n) => (
                            <Link
                                key={n.href}
                                href={n.href}
                                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                                    n.cocok(url)
                                        ? 'bg-sw-biru/10 text-sw-biru'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                {n.label}
                            </Link>
                        ))}
                    </nav>
                    <form
                        onSubmit={cari}
                        className="relative ml-auto w-full max-w-sm"
                    >
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Cari cat, merek, warna..."
                            className="h-10 w-full rounded-full bg-sw-biru/5 pr-4 pl-10 text-sm ring-1 ring-sw-biru/15 outline-none focus:ring-2 focus:ring-sw-biru/40"
                        />
                    </form>
                    <IkonKeranjang />
                </div>
            </header>

            {/* Header mobile */}
            {header === 'cari' && (
                <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur md:hidden">
                    <Garis />
                    <div className="flex h-14 items-center gap-2 px-3 pt-0.5">
                        <Merek teks={false} />
                        <Link
                            href="/shop?fokus=1"
                            className="flex h-10 flex-1 items-center gap-2 rounded-full bg-sw-biru/5 px-4 text-sm text-muted-foreground ring-1 ring-sw-biru/15"
                        >
                            <Search className="size-4 text-sw-biru" /> Cari cat,
                            merek, warna...
                        </Link>
                        <IkonKeranjang />
                    </div>
                </header>
            )}
            {header === 'judul' && (
                <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur md:hidden">
                    <Garis />
                    <div className="flex h-14 items-center gap-1 px-2 pt-0.5">
                        {kembali ? (
                            <Link
                                href={kembali}
                                aria-label="Kembali"
                                className="rounded-full p-2"
                            >
                                <ChevronLeft className="size-6" />
                            </Link>
                        ) : (
                            <button
                                onClick={balik}
                                aria-label="Kembali"
                                className="rounded-full p-2"
                            >
                                <ChevronLeft className="size-6" />
                            </button>
                        )}
                        <h1 className="flex-1 truncate px-1 text-base font-bold">
                            {judul}
                        </h1>
                        <IkonKeranjang />
                    </div>
                </header>
            )}

            <main
                className={`mx-auto w-full max-w-6xl ${nav ? 'pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-10' : 'md:pb-10'}`}
            >
                {children}
            </main>

            {/* Navbar bawah ala TikTok */}
            {nav && (
                <nav
                    aria-label="Menu utama"
                    className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
                >
                    <ul className="mx-auto grid h-16 max-w-md grid-cols-4">
                        {NAV.map((n) => {
                            const aktif = n.cocok(url);
                            const Ikon = n.ikon;
                            return (
                                <li key={n.href} className="relative">
                                    {aktif && (
                                        <span className="absolute inset-x-6 top-0 h-0.5 rounded-b-full bg-sw-merah" />
                                    )}
                                    <Link
                                        href={n.href}
                                        className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition ${
                                            aktif
                                                ? 'text-sw-biru'
                                                : 'text-muted-foreground'
                                        }`}
                                    >
                                        <span className="relative">
                                            <Ikon
                                                className={`size-6 ${aktif ? '[stroke-width:2.4]' : ''}`}
                                            />
                                            {n.href === '/keranjang' &&
                                                total > 0 && (
                                                    <span className="absolute -top-1.5 -right-2.5 flex min-w-[17px] items-center justify-center rounded-full bg-sw-merah px-1 text-[10px] leading-[17px] font-bold text-white">
                                                        {total > 99
                                                            ? '99+'
                                                            : total}
                                                    </span>
                                                )}
                                        </span>
                                        {n.label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            )}
        </div>
    );
}
