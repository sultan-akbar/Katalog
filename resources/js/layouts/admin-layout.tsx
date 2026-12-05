import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    ClipboardList,
    Download,
    Image as ImageIcon,
    Layers,
    LayoutDashboard,
    LogOut,
    Menu,
    Moon,
    Package,
    Settings,
    Shield,
    ShoppingCart,
    Sun,
    Tags,
    Ticket,
    Truck,
    Wallet,
    X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
    CSSProperties,
    PropsWithChildren,
    useEffect,
    useRef,
    useState,
} from 'react';
import { Flash } from '@/components/admin/ui';
import Logo from '@/components/logo';
import { useLenis } from '@/components/toko/smooth-scroll';
import { useIzin } from '@/hooks/use-izin';
import { usePwaInstall } from '@/hooks/use-pwa-install';
import { useTema } from '@/hooks/use-tema';

const GRUP = [
    {
        judul: 'Utama',
        menu: [
            {
                nama: 'Dashboard',
                href: '/admin',
                izin: 'dashboard.lihat',
                ikon: LayoutDashboard,
            },
        ],
    },
    {
        judul: 'Katalog',
        menu: [
            {
                nama: 'Produk',
                href: '/admin/produk',
                izin: 'produk.lihat',
                ikon: Package,
            },
            {
                nama: 'Kategori',
                href: '/admin/kategori',
                izin: 'kategori.kelola',
                ikon: Tags,
            },
            {
                nama: 'Stok',
                href: '/admin/stok',
                izin: 'stok.lihat',
                ikon: Layers,
            },
        ],
    },
    {
        judul: 'Transaksi',
        menu: [
            {
                nama: 'Pesanan',
                href: '/admin/pesanan',
                izin: 'pesanan.lihat',
                ikon: ShoppingCart,
            },
            {
                nama: 'Refund',
                href: '/admin/refund',
                izin: 'refund.proses',
                ikon: ShoppingCart,
            },
            {
                nama: 'Pengiriman',
                href: '/admin/pengiriman',
                izin: 'pengiriman.kelola',
                ikon: Truck,
            },
            {
                nama: 'Pembayaran',
                href: '/admin/pembayaran',
                izin: 'pembayaran.lihat',
                ikon: Wallet,
            },
            {
                nama: 'Voucher',
                href: '/admin/voucher',
                izin: 'voucher.kelola',
                ikon: Ticket,
            },
        ],
    },
    {
        judul: 'Laporan',
        menu: [
            {
                nama: 'Laporan Penjualan',
                href: '/admin/laporan/penjualan',
                izin: 'laporan.penjualan',
                ikon: BarChart3,
            },
            {
                nama: 'Laporan Stok',
                href: '/admin/laporan/stok',
                izin: 'laporan.stok',
                ikon: ClipboardList,
            },
        ],
    },
    {
        judul: 'Sistem',
        menu: [
            {
                nama: 'Tampilan Toko',
                href: '/admin/tampilan',
                izin: 'tampilan.banner',
                ikon: ImageIcon,
            },
            {
                nama: 'Pengaturan',
                href: '/admin/pengaturan',
                izin: 'pengaturan.situs',
                ikon: Settings,
            },
            {
                nama: 'Kelola Admin',
                href: '/admin/pengguna',
                izin: 'pengguna.kelola',
                ikon: Shield,
            },
        ],
    },
];

const PERAN: Record<string, string> = {
    super_admin: 'Super Admin',
    admin_gudang: 'Admin Gudang',
    admin_keuangan: 'Admin Keuangan',
    admin_konten: 'Admin Konten',
    pelanggan: 'Pelanggan',
};

type User = { name: string; peran: string };

/* ---------- Sidebar: nav bisa di-scroll sendiri, dengan bayangan atas/bawah ---------- */
function Sidebar({
    url,
    user,
    idPrefix,
    onNavigasi,
}: {
    url: string;
    user: User;
    idPrefix: string;
    onNavigasi?: () => void;
}) {
    const { can } = useIzin();
    const { bisaPasang, pasang } = usePwaInstall();
    const nav = useRef<HTMLElement>(null);
    const [atas, setAtas] = useState(false);
    const [bawah, setBawah] = useState(false);

    const aktif = (href: string) =>
        href === '/admin' ? url === '/admin' : url.startsWith(href);
    const inisial = user.name
        .split(' ')
        .map((s) => s[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    const hitung = () => {
        const el = nav.current;
        if (!el) return;
        setAtas(el.scrollTop > 4);
        setBawah(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
    };

    useEffect(() => {
        hitung();
        window.addEventListener('resize', hitung);
        return () => window.removeEventListener('resize', hitung);
    }, []);

    /* bawa menu aktif ke dalam pandangan saat halaman berganti */
    useEffect(() => {
        const el = nav.current?.querySelector<HTMLElement>(
            '[data-aktif="true"]',
        );
        el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        const t = setTimeout(hitung, 350);
        return () => clearTimeout(t);
    }, [url]);

    return (
        <div className="flex h-full min-h-0 flex-col">
            <div className="flex shrink-0 items-center gap-3 px-5 py-5">
                <div className="flex size-11 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-border">
                    <Logo varian="ikon" className="h-full w-auto" />
                </div>
                <div className="leading-tight">
                    <div className="text-base font-extrabold tracking-tight">
                        <span className="text-sw-navy dark:text-white">
                            Sinergi
                        </span>
                        <span className="text-sw-merah">Warna</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                        Panel Admin
                    </div>
                </div>
            </div>

            <div className="relative min-h-0 flex-1">
                <div
                    aria-hidden
                    className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-6 bg-gradient-to-b from-card to-transparent transition-opacity duration-200 ${atas ? 'opacity-100' : 'opacity-0'}`}
                />

                {/* data-lenis-prevent: scroll roda mouse di sini tidak diambil alih Lenis */}
                <nav
                    ref={nav}
                    data-lenis-prevent
                    onScroll={hitung}
                    className="h-full [scrollbar-width:thin] [scrollbar-color:var(--color-border)_transparent] space-y-5 overflow-y-auto overscroll-contain px-3 pt-1 pb-6"
                >
                    {GRUP.map((g) => {
                        const item = g.menu.filter((m) => can(m.izin));
                        if (!item.length) return null;
                        return (
                            <div key={g.judul}>
                                <div className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                    {g.judul}
                                </div>
                                <div className="space-y-0.5">
                                    {item.map(({ nama, href, ikon: Ikon }) => {
                                        const on = aktif(href);
                                        return (
                                            <Link
                                                key={href}
                                                href={href}
                                                onClick={onNavigasi}
                                                data-aktif={on}
                                                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                                                    on
                                                        ? 'text-blue-700 dark:text-blue-300'
                                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                                }`}
                                            >
                                                {on && (
                                                    <motion.span
                                                        layoutId={`${idPrefix}-menu-aktif`}
                                                        transition={{
                                                            type: 'spring',
                                                            stiffness: 500,
                                                            damping: 38,
                                                        }}
                                                        className="absolute inset-0 rounded-xl bg-blue-600/10"
                                                    >
                                                        <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-blue-600" />
                                                    </motion.span>
                                                )}
                                                <Ikon className="relative size-[18px] transition-transform duration-300 group-hover:scale-110" />
                                                <span className="relative">
                                                    {nama}
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </nav>

                <div
                    aria-hidden
                    className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 h-8 bg-gradient-to-t from-card to-transparent transition-opacity duration-200 ${bawah ? 'opacity-100' : 'opacity-0'}`}
                />
            </div>

            <div className="shrink-0 space-y-3 border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                {bisaPasang && (
                    <button
                        onClick={pasang}
                        className="flex w-full items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2.5 text-sm font-medium text-white shadow-md transition active:scale-95"
                    >
                        <Download className="size-4" /> Install aplikasi
                    </button>
                )}
                <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-2.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white">
                        {inisial}
                    </div>
                    <div className="min-w-0 flex-1 leading-tight">
                        <div className="truncate text-sm font-semibold">
                            {user.name}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">
                            {PERAN[user.peran] ?? user.peran}
                        </div>
                    </div>
                    <button
                        onClick={() => router.post('/logout')}
                        title="Keluar"
                        aria-label="Keluar"
                        className="rounded-lg p-2 text-muted-foreground transition hover:bg-red-500/10 hover:text-red-600"
                    >
                        <LogOut className="size-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function AdminLayout({ children }: PropsWithChildren) {
    const { url, props } = usePage<{ auth: { user: User } }>();
    const { gelap, toggle } = useTema();
    const lenis = useLenis();
    const [buka, setBuka] = useState(false);

    const user = props.auth.user;
    const tanggal = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
    const halaman = url.split('?')[0];

    /* drawer HP terbuka: kunci scroll halaman, Esc menutup */
    useEffect(() => {
        if (!buka) return;
        lenis?.stop();
        const lama = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const esc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setBuka(false);
        };
        window.addEventListener('keydown', esc);
        return () => {
            lenis?.start();
            document.body.style.overflow = lama;
            window.removeEventListener('keydown', esc);
        };
    }, [buka, lenis]);

    return (
        <div
            className="min-h-dvh bg-muted/30 text-foreground"
            style={{ '--admin-header': '4rem' } as CSSProperties}
        >
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-card lg:block">
                <Sidebar url={url} user={user} idPrefix="desk" />
            </aside>

            <AnimatePresence>
                {buka && (
                    <div className="fixed inset-0 z-40 lg:hidden">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                            onClick={() => setBuka(false)}
                        />
                        <motion.aside
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{
                                type: 'spring',
                                stiffness: 380,
                                damping: 38,
                            }}
                            drag="x"
                            dragConstraints={{ left: 0, right: 0 }}
                            dragElastic={{ left: 0.4, right: 0 }}
                            onDragEnd={(_, info) => {
                                if (
                                    info.offset.x < -70 ||
                                    info.velocity.x < -400
                                )
                                    setBuka(false);
                            }}
                            className="absolute inset-y-0 left-0 h-dvh w-[min(18rem,85vw)] bg-card shadow-2xl"
                        >
                            <button
                                onClick={() => setBuka(false)}
                                aria-label="Tutup menu"
                                className="absolute top-4 right-3 z-20 rounded-lg p-1.5 hover:bg-muted"
                            >
                                <X className="size-5" />
                            </button>
                            <Sidebar
                                url={url}
                                user={user}
                                idPrefix="mob"
                                onNavigasi={() => setBuka(false)}
                            />
                        </motion.aside>
                    </div>
                )}
            </AnimatePresence>

            <div className="lg:pl-64">
                <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur lg:px-8">
                    <button
                        onClick={() => setBuka(true)}
                        aria-label="Buka menu"
                        className="rounded-lg p-2 transition hover:bg-muted active:scale-90 lg:hidden"
                    >
                        <Menu className="size-5" />
                    </button>
                    <div className="hidden text-sm text-muted-foreground sm:block">
                        {tanggal}
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                        <button
                            onClick={toggle}
                            title="Ganti tema"
                            aria-label="Ganti tema"
                            className="overflow-hidden rounded-xl border bg-card p-2 text-muted-foreground transition hover:text-foreground active:scale-90"
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.span
                                    key={gelap ? 'g' : 't'}
                                    className="block"
                                    initial={{ rotate: -90, opacity: 0 }}
                                    animate={{ rotate: 0, opacity: 1 }}
                                    exit={{ rotate: 90, opacity: 0 }}
                                    transition={{ duration: 0.18 }}
                                >
                                    {gelap ? (
                                        <Sun className="size-4" />
                                    ) : (
                                        <Moon className="size-4" />
                                    )}
                                </motion.span>
                            </AnimatePresence>
                        </button>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl p-4 lg:p-8">
                    <Flash />
                    {/* key per halaman (tanpa query) agar filter tidak memicu animasi ulang */}
                    <motion.div
                        key={halaman}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.35,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                    >
                        {children}
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
