import { Head, router } from '@inertiajs/react';
import { ArrowUp, PackageSearch, Search, X } from 'lucide-react';
import {
    FormEvent,
    ReactNode,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';
import { GayaHias } from '@/components/toko/hias';
import IkonKeranjang from '@/components/toko/ikon-keranjang';
import KartuProduk, { KartuSkeleton } from '@/components/toko/kartu-produk';
import { ProdukKartu, SEMBUNYI_SCROLL } from '@/components/toko/tipe';
import StoreLayout from '@/layouts/store-layout';
import { AnimatePresence, motion } from 'motion/react';
import { useGulir } from '@/components/toko/smooth-scroll';

type Filter = { q: string; kategori: string; urut: string };
type Props = {
    produk: { data: ProdukKartu[]; lanjut: boolean };
    filter: Filter;
    kategori: { id: number; nama: string; slug: string }[];
};

const URUT: [string, string][] = [
    ['terbaru', 'Terbaru'],
    ['terlaris', 'Terlaris'],
    ['termurah', 'Harga terendah'],
    ['termahal', 'Harga tertinggi'],
];

/* titik warna kecil di tiap kategori, bergilir seperti deretan contoh warna */
const TITIK = [
    'from-sw-merah to-sw-merah-tua',
    'from-sw-biru to-sw-navy',
    'from-sw-merah-tua to-sw-navy',
    'from-sw-biru-muda to-sw-biru',
];

const keUrl = (f: Filter) =>
    Object.fromEntries(
        Object.entries(f).filter(
            ([k, v]) => v !== '' && !(k === 'urut' && v === 'terbaru'),
        ),
    );

function DaftarProduk({
    awal,
    lanjutAwal,
    filter,
}: {
    awal: ProdukKartu[];
    lanjutAwal: boolean;
    filter: Filter;
}) {
    const [items, setItems] = useState(awal);
    const [halaman, setHalaman] = useState(1);
    const [lanjut, setLanjut] = useState(lanjutAwal);
    const [memuat, setMemuat] = useState(false);
    const [galat, setGalat] = useState(false);
    const sentinel = useRef<HTMLDivElement>(null);
    const sibuk = useRef(false);
    const jumlahAwal = useRef(awal.length);

    const muat = useCallback(async () => {
        if (sibuk.current || !lanjut) return;
        sibuk.current = true;
        setMemuat(true);
        setGalat(false);
        try {
            const p = new URLSearchParams({
                ...keUrl(filter),
                page: String(halaman + 1),
            });
            const res = await fetch(`/shop/muat?${p.toString()}`, {
                headers: { Accept: 'application/json' },
            });
            if (!res.ok) throw new Error('gagal');
            const json = (await res.json()) as {
                data: ProdukKartu[];
                lanjut: boolean;
            };
            setItems((prev) => {
                const ada = new Set(prev.map((x) => x.id));
                return [...prev, ...json.data.filter((x) => !ada.has(x.id))];
            });
            setHalaman(halaman + 1);
            setLanjut(json.lanjut);
        } catch {
            setGalat(true);
        } finally {
            sibuk.current = false;
            setMemuat(false);
        }
    }, [filter, halaman, lanjut]);

    useEffect(() => {
        const el = sentinel.current;
        if (!el || !lanjut || galat) return;
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) void muat();
            },
            { rootMargin: '600px 0px' },
        );
        io.observe(el);
        return () => io.disconnect();
    }, [muat, lanjut, galat]);

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center px-6 py-20 text-center">
                <div className="relative">
                    <span className="hs-goyang flex size-24 items-center justify-center rounded-3xl bg-gradient-to-br from-sw-biru/15 to-sw-merah/15">
                        <PackageSearch className="size-11 text-sw-biru" />
                    </span>
                    <span className="absolute -top-2 -right-2 size-4 rounded-full bg-sw-merah shadow-lg" />
                    <span className="absolute -bottom-1 -left-3 size-3 rounded-full bg-sw-biru shadow-lg" />
                </div>
                <div className="mt-5 text-lg font-extrabold tracking-tight">
                    Belum ketemu yang cocok
                </div>
                <p className="mt-1 max-w-64 text-sm text-muted-foreground">
                    Coba kata kunci yang lebih singkat, atau lihat semua
                    kategori.
                </p>
                <button
                    onClick={() => router.get('/shop')}
                    className="mt-5 rounded-full bg-gradient-to-r from-sw-merah to-sw-merah-tua px-7 py-3 text-sm font-bold text-white shadow-lg shadow-sw-merah/25 transition active:scale-95"
                >
                    Reset filter
                </button>
            </div>
        );
    }

    return (
        <>
            <div className="grid grid-cols-2 gap-2.5 px-2.5 pt-1 pb-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4 md:px-6 lg:grid-cols-5">
                {items.map((p, idx) => {
                    const baru = idx >= jumlahAwal.current;
                    return (
                        <motion.div
                            key={p.id}
                            className="h-full"
                            initial={{ opacity: 0, y: 24, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{
                                duration: 0.45,
                                ease: [0.22, 1, 0.36, 1],
                                delay: baru
                                    ? ((idx - jumlahAwal.current) % 10) * 0.04
                                    : Math.min(idx, 8) * 0.04,
                            }}
                        >
                            <KartuProduk p={p} />
                        </motion.div>
                    );
                })}
                {memuat &&
                    Array.from({ length: 4 }, (_, i) => (
                        <KartuSkeleton key={`s${i}`} />
                    ))}
            </div>
            {galat && (
                <div className="pb-6 text-center">
                    <p className="text-sm text-muted-foreground">
                        Gagal memuat produk.
                    </p>
                    <button
                        onClick={() => void muat()}
                        className="mt-2 rounded-full border px-5 py-2 text-sm font-semibold"
                    >
                        Coba lagi
                    </button>
                </div>
            )}
            {!lanjut && items.length > 6 && (
                <div className="flex items-center justify-center gap-3 pt-2 pb-8 text-xs text-muted-foreground">
                    <span className="h-px w-10 bg-border" />
                    Itu semua produk kami
                    <span className="h-px w-10 bg-border" />
                </div>
            )}
            <div ref={sentinel} className="h-1" />
        </>
    );
}

export default function Shop({ produk, filter, kategori }: Props) {
    const [q, setQ] = useState(filter.q);
    const [naik, setNaik] = useState(false);
    const input = useRef<HTMLInputElement>(null);

    const pergi = (next: Filter) =>
        router.get('/shop', keUrl(next), {
            preserveState: true,
            replace: true,
        });

    const gulir = useGulir();

    <AnimatePresence>
        {naik && (
            <motion.button
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                whileTap={{ scale: 0.88 }}
                onClick={() => gulir(0)}
                aria-label="Kembali ke atas"
                className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-sw-merah to-sw-merah-tua text-white shadow-xl shadow-sw-merah/30 md:bottom-8"
            >
                <ArrowUp className="size-5" />
            </motion.button>
        )}
    </AnimatePresence>;

    // pencarian otomatis setelah berhenti mengetik
    useEffect(() => {
        if (q === filter.q) return;
        const t = setTimeout(() => pergi({ ...filter, q: q.trim() }), 450);
        return () => clearTimeout(t);
    }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

    // sinkron bila filter berubah dari luar (tombol back, pencarian di header desktop)
    useEffect(() => {
        setQ(filter.q);
    }, [filter.q]);

    useEffect(() => {
        if (new URLSearchParams(window.location.search).has('fokus'))
            input.current?.focus();
    }, []);

    useEffect(() => {
        const f = () => setNaik(window.scrollY > 700);
        f();
        window.addEventListener('scroll', f, { passive: true });
        return () => window.removeEventListener('scroll', f);
    }, []);

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        pergi({ ...filter, q: q.trim() });
        input.current?.blur();
    };

    const namaKategori = kategori.find((k) => k.slug === filter.kategori)?.nama;
    const judul = filter.q
        ? `Hasil untuk “${filter.q}”`
        : (namaKategori ?? 'Semua produk');

    return (
        <>
            <Head title="Shop" />
            <GayaHias />

            <div className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur md:top-16">
                <form
                    onSubmit={kirim}
                    className="flex items-center gap-2 px-3 py-2 md:hidden"
                >
                    <div className="relative flex-1">
                        <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            ref={input}
                            type="search"
                            enterKeyHint="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Cari cat, merek, warna..."
                            className="h-10 w-full rounded-full bg-muted pr-9 pl-10 text-sm transition outline-none focus:bg-background focus:ring-2 focus:ring-sw-biru/40 [&::-webkit-search-cancel-button]:hidden"
                        />
                        {q && (
                            <button
                                type="button"
                                aria-label="Hapus"
                                onClick={() => {
                                    setQ('');
                                    input.current?.focus();
                                }}
                                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-muted-foreground"
                            >
                                <X className="size-4" />
                            </button>
                        )}
                    </div>
                    <IkonKeranjang />
                </form>

                {/* kategori */}
                <div
                    className={`flex gap-2 overflow-x-auto px-3 pt-2 pb-2 md:px-6 ${SEMBUNYI_SCROLL}`}
                >
                    <button
                        onClick={() => pergi({ ...filter, kategori: '' })}
                        className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition active:scale-95 ${
                            filter.kategori === ''
                                ? 'bg-gradient-to-r from-sw-biru to-sw-navy text-white shadow-md shadow-sw-biru/25'
                                : 'bg-muted hover:bg-muted/70'
                        }`}
                    >
                        Semua
                    </button>
                    {kategori.map((k, i) => {
                        const aktif = filter.kategori === k.slug;
                        return (
                            <button
                                key={k.id}
                                onClick={() =>
                                    pergi({ ...filter, kategori: k.slug })
                                }
                                className={`flex shrink-0 items-center gap-2 rounded-full py-1.5 pr-4 pl-2.5 text-sm font-semibold transition active:scale-95 ${
                                    aktif
                                        ? 'bg-gradient-to-r from-sw-biru to-sw-navy text-white shadow-md shadow-sw-biru/25'
                                        : 'bg-muted hover:bg-muted/70'
                                }`}
                            >
                                <span
                                    className={`size-3.5 rounded-full bg-gradient-to-br ring-2 ${TITIK[i % TITIK.length]} ${aktif ? 'ring-white/60' : 'ring-card'}`}
                                />
                                {k.nama}
                            </button>
                        );
                    })}
                </div>

                {/* urutan: segmented control */}
                <div className="px-3 pb-2.5 md:px-6">
                    <div
                        className={`flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-full bg-muted p-1 ${SEMBUNYI_SCROLL}`}
                    >
                        {URUT.map(([nilai, label]) => (
                            <button
                                key={nilai}
                                onClick={() =>
                                    pergi({ ...filter, urut: nilai })
                                }
                                className={`shrink-0 rounded-full px-3.5 py-1 text-xs transition duration-200 ${
                                    filter.urut === nilai
                                        ? 'bg-card font-bold text-foreground shadow-sm'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-1 md:px-6">
                <h1 className="min-w-0 truncate text-lg font-extrabold tracking-tight">
                    {judul}
                </h1>
                {(filter.q || filter.kategori) && (
                    <button
                        onClick={() => router.get('/shop')}
                        className="flex shrink-0 items-center gap-1 rounded-full bg-sw-merah/10 px-3 py-1 text-xs font-bold text-sw-merah transition hover:bg-sw-merah hover:text-white active:scale-95"
                    >
                        <X className="size-3" /> Hapus filter
                    </button>
                )}
            </div>

            <DaftarProduk
                key={JSON.stringify(filter)}
                awal={produk.data}
                lanjutAwal={produk.lanjut}
                filter={filter}
            />

            {naik && (
                <button
                    onClick={() =>
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                    }
                    aria-label="Kembali ke atas"
                    className="hs-pop fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-sw-merah to-sw-merah-tua text-white shadow-xl shadow-sw-merah/30 transition active:scale-90 md:bottom-8"
                >
                    <ArrowUp className="size-5" />
                </button>
            )}
        </>
    );
}

Shop.layout = (page: ReactNode) => (
    <StoreLayout header="tidak">{page}</StoreLayout>
);
