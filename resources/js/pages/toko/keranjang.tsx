import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, Check, Minus, Plus, Sparkles, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CSSProperties, ReactNode, useEffect, useState } from 'react';
import Logo from '@/components/logo';
import { Butir, Daftar } from '@/components/toko/gerak';
import { GayaHias, TepiStruk, useAngka } from '@/components/toko/hias';
import StoreLayout from '@/layouts/store-layout';
import { rupiah } from '@/lib/format';
import {
    hapusItem,
    hapusItems,
    setPilih,
    setPilihBanyak,
    ubahJumlah,
    useKeranjang,
} from '@/lib/keranjang';
import type { ItemKeranjang } from '@/lib/keranjang';

type Info = {
    id: number;
    produk: string;
    slug: string | null;
    gambar: string | null;
    varian: string;
    harga: number;
    harga_coret: number | null;
    tersedia: number;
    aktif: boolean;
};
type Baris = { it: ItemKeranjang; d: Info };

function Centang({
    aktif,
    sebagian = false,
    disabled = false,
    onClick,
    label,
}: {
    aktif: boolean;
    sebagian?: boolean;
    disabled?: boolean;
    onClick: () => void;
    label: string;
}) {
    const nyala = aktif || sebagian;
    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={sebagian ? 'mixed' : aktif}
            aria-label={label}
            disabled={disabled}
            onClick={onClick}
            className="-m-2 flex shrink-0 p-2 disabled:opacity-30"
        >
            <span
                className={`flex size-[22px] items-center justify-center rounded-full border-2 transition duration-200 ${
                    nyala
                        ? 'scale-110 border-sw-merah bg-sw-merah text-white'
                        : 'border-muted-foreground/40 bg-background'
                }`}
            >
                {aktif ? (
                    <Check className="hs-pop size-3.5 [stroke-width:3]" />
                ) : sebagian ? (
                    <Minus className="size-3.5 [stroke-width:3]" />
                ) : null}
            </span>
        </button>
    );
}

function Gambar({ src, alt }: { src: string | null; alt: string }) {
    return src ? (
        <img
            src={src}
            alt={alt}
            loading="lazy"
            className="size-full object-cover"
        />
    ) : (
        <span className="flex size-full items-center justify-center bg-gradient-to-br from-sw-biru/10 to-sw-merah/10">
            <Logo varian="ikon" className="h-8 w-auto opacity-40 grayscale" />
        </span>
    );
}

const KATEGORI = [
    { nama: 'Cat Tembok', warna: '#e9d8bd', q: 'cat tembok' },
    { nama: 'Cat Kayu & Besi', warna: '#8b5a3c', q: 'cat kayu' },
    { nama: 'Waterproofing', warna: '#2f6fb5', q: 'waterproofing' },
    { nama: 'Perlengkapan', warna: '#e11d2e', q: 'kuas' },
];

function KeranjangKosong() {
    return (
        <div className="relative isolate mx-auto max-w-2xl overflow-hidden px-6 pt-10 pb-20 text-center md:pt-16">
            {/* latar titik-titik + blob warna */}
            <div
                aria-hidden
                className="absolute inset-0 -z-10 [background-image:radial-gradient(var(--color-border)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent_75%)] [background-size:18px_18px] opacity-70"
            />
            <div
                aria-hidden
                className="absolute top-4 -left-16 -z-10 size-52 rounded-full bg-sw-biru/15 blur-3xl"
            />
            <div
                aria-hidden
                className="absolute top-24 -right-16 -z-10 size-52 rounded-full bg-sw-merah/15 blur-3xl"
            />

            <Daftar jeda={0.12}>
                {/* ilustrasi kaleng cat */}
                <Butir>
                    <div className="relative mx-auto size-48 md:size-56">
                        <span
                            style={{ '--r': '-12deg' } as CSSProperties}
                            className="absolute top-6 left-0 size-9 animate-melayang rounded-xl bg-[#f4c542] shadow-lg ring-4 ring-white/80 dark:ring-white/10"
                        />
                        <span
                            style={
                                {
                                    '--r': '14deg',
                                    animationDelay: '-1.5s',
                                } as CSSProperties
                            }
                            className="absolute top-2 right-1 size-7 animate-melayang rounded-lg bg-sw-biru shadow-lg ring-4 ring-white/80 dark:ring-white/10"
                        />
                        <span
                            style={
                                {
                                    '--r': '8deg',
                                    animationDelay: '-3s',
                                } as CSSProperties
                            }
                            className="absolute right-0 bottom-8 size-8 animate-melayang rounded-xl bg-[#2fa57a] shadow-lg ring-4 ring-white/80 dark:ring-white/10"
                        />

                        <svg
                            viewBox="0 0 160 160"
                            className="absolute inset-0 size-full drop-shadow-xl"
                            aria-hidden
                        >
                            <ellipse
                                cx="80"
                                cy="148"
                                rx="44"
                                ry="6"
                                className="fill-foreground/10"
                            />
                            {/* tutup & pegangan */}
                            <path
                                d="M48 52 C48 22 112 22 112 52"
                                fill="none"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                                className="stroke-muted-foreground/50"
                            />
                            {/* badan */}
                            <path
                                d="M42 56 L50 138 Q80 148 110 138 L118 56 Z"
                                className="fill-white stroke-border"
                                strokeWidth="2"
                            />
                            <path
                                d="M42 56 L50 138 Q80 148 110 138 L118 56 Z"
                                className="fill-sw-biru/10"
                            />
                            {/* label */}
                            <path
                                d="M47 84 H113 L111 116 H49 Z"
                                className="fill-sw-biru"
                            />
                            <path
                                d="M47 84 H113 L112.4 92 H47.6 Z"
                                className="fill-sw-merah"
                            />
                            <circle
                                cx="80"
                                cy="104"
                                r="8"
                                className="fill-white"
                            />
                            {/* tutup atas */}
                            <ellipse
                                cx="80"
                                cy="56"
                                rx="38"
                                ry="9"
                                className="fill-muted stroke-border"
                                strokeWidth="2"
                            />
                            {/* cat meluber & menetes */}
                            <path
                                d="M44 56 Q80 70 116 56 L116 62 Q104 72 96 64 Q92 78 84 64 Q76 70 70 62 Q60 74 52 63 Z"
                                className="fill-sw-merah"
                            />
                            <rect
                                x="90"
                                y="62"
                                width="7"
                                height="22"
                                rx="3.5"
                                className="origin-top animate-tetes fill-sw-merah"
                            />
                            <rect
                                x="58"
                                y="62"
                                width="6"
                                height="14"
                                rx="3"
                                className="origin-top animate-tetes fill-sw-merah [animation-delay:-1.3s]"
                            />
                        </svg>
                    </div>
                </Butir>

                <Butir>
                    <h2 className="mt-6 text-[22px] leading-tight font-extrabold tracking-tight md:text-3xl">
                        Keranjangmu masih{' '}
                        <span className="bg-gradient-to-r from-sw-merah to-sw-merah-tua bg-clip-text text-transparent">
                            kosong
                        </span>
                    </h2>
                    <p className="mx-auto mt-2 max-w-64 text-sm text-muted-foreground md:max-w-sm md:text-base">
                        Warnai ruangan impianmu, mulai dari satu kaleng cat.
                    </p>

                    <Link
                        href="/shop"
                        className="group relative mt-6 inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-sw-merah to-sw-merah-tua py-3.5 pr-5 pl-7 text-sm font-bold text-white shadow-xl shadow-sw-merah/30 active:scale-95"
                    >
                        <span
                            aria-hidden
                            className="absolute inset-y-0 left-0 w-1/3 animate-kilau bg-white/25"
                        />
                        <span className="relative">Mulai belanja</span>
                        <span className="relative flex size-6 items-center justify-center rounded-full bg-white/20 transition group-hover:translate-x-0.5">
                            <ArrowRight className="size-3.5" />
                        </span>
                    </Link>
                </Butir>

                {/* jalan pintas kategori */}
                <Butir>
                    <div className="mt-10">
                        <div className="flex items-center gap-3 text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
                            <span className="h-px flex-1 bg-border" />
                            Cari berdasarkan kebutuhan
                            <span className="h-px flex-1 bg-border" />
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
                            {KATEGORI.map((k) => (
                                <Link
                                    key={k.nama}
                                    href={`/shop?q=${encodeURIComponent(k.q)}`}
                                    className="flex items-center gap-2.5 rounded-2xl bg-card p-2.5 text-left ring-1 ring-border/60 transition hover:-translate-y-0.5 hover:shadow-md active:scale-95"
                                >
                                    <span
                                        className="size-9 shrink-0 rounded-xl shadow-inner ring-1 ring-black/5"
                                        style={{
                                            background: `linear-gradient(135deg, ${k.warna}, ${k.warna}cc)`,
                                        }}
                                    />
                                    <span className="text-xs leading-tight font-semibold">
                                        {k.nama}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </Butir>
            </Daftar>
        </div>
    );
}

export default function Keranjang() {
    const { items } = useKeranjang();
    const [siap, setSiap] = useState(false);
    const [info, setInfo] = useState<Record<string, Info> | null>(null);
    const [galat, setGalat] = useState(false);

    useEffect(() => {
        setSiap(true);
    }, []);

    const kunci = items
        .map((i) => i.varian_id)
        .sort((a, b) => a - b)
        .join(',');

    useEffect(() => {
        if (!kunci) {
            setInfo({});
            return;
        }
        const ac = new AbortController();
        setGalat(false);
        fetch(`/keranjang/detail?ids=${kunci}`, {
            headers: { Accept: 'application/json' },
            signal: ac.signal,
        })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error('gagal'))))
            .then((j: { items: Record<string, Info> | Info[] }) =>
                setInfo(Array.isArray(j.items) ? {} : j.items),
            )
            .catch(() => {
                if (!ac.signal.aborted) setGalat(true);
            });
        return () => ac.abort();
    }, [kunci]);

    // sesuaikan jumlah dengan stok terbaru
    useEffect(() => {
        if (!info) return;
        for (const it of items) {
            const d = info[String(it.varian_id)];
            if (d && d.aktif && d.tersedia > 0 && it.jumlah > d.tersedia)
                ubahJumlah(it.varian_id, d.tersedia);
        }
    }, [info, items]);

    // turunan dihitung sebelum return awal supaya urutan hook tetap
    const semuaBaris = items.map((it) => ({
        it,
        d: info?.[String(it.varian_id)],
    }));
    const bisa = semuaBaris.filter(
        (b): b is Baris => !!b.d && b.d.aktif && b.d.tersedia > 0,
    );
    const tidakBisa = semuaBaris.filter(
        (b) => !b.d || !b.d.aktif || b.d.tersedia <= 0,
    );

    const qty = (b: Baris) => Math.min(b.it.jumlah, b.d.tersedia);
    const dipilih = bisa.filter((b) => b.it.pilih);
    const semua = bisa.length > 0 && dipilih.length === bisa.length;
    const sebagian = dipilih.length > 0 && !semua;
    const jumlahDipilih = dipilih.reduce((a, b) => a + qty(b), 0);
    const total = dipilih.reduce((a, b) => a + b.d.harga * qty(b), 0);
    const hemat = dipilih.reduce(
        (a, b) =>
            a +
            (b.d.harga_coret !== null
                ? (b.d.harga_coret - b.d.harga) * qty(b)
                : 0),
        0,
    );
    const totalTampil = useAngka(total);
    const hematTampil = useAngka(hemat);

    if (!siap || (items.length > 0 && info === null && !galat)) {
        return (
            <div className="mx-auto max-w-3xl space-y-3 p-4">
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        className="flex gap-3 rounded-2xl bg-card p-3 ring-1 ring-border/60"
                    >
                        <div className="size-24 animate-pulse rounded-xl bg-muted" />
                        <div className="flex-1 space-y-2 py-1">
                            <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                            <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                            <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <>
                <Head title="Keranjang" />
                <GayaHias />
                <KeranjangKosong />
            </>
        );
    }

    const pilihSemua = () =>
        setPilihBanyak(
            bisa.map((b) => b.it.varian_id),
            !semua,
        );
    const hapusTerpilih = () => {
        if (dipilih.length === 0) return;
        if (window.confirm(`Hapus ${dipilih.length} barang dari keranjang?`))
            hapusItems(dipilih.map((b) => b.it.varian_id));
    };
    const checkout = () => {
        if (dipilih.length > 0) router.visit('/checkout');
    };

    /* animasi keluar ditangani AnimatePresence, cukup hapus dari penyimpanan */
    const buang = (id: number) => hapusItem(id);

    return (
        <>
            <GayaHias />
            <div className="mx-auto max-w-6xl md:grid md:grid-cols-[1fr_340px] md:gap-6 md:px-6 md:py-6 lg:grid-cols-[1fr_380px]">
                <div className="space-y-3 p-3 md:p-0">
                    <h1 className="hidden text-2xl font-bold md:block">
                        Keranjang
                    </h1>
                    {galat && (
                        <div className="rounded-xl bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-400">
                            Gagal memuat harga terbaru. Periksa koneksi lalu
                            muat ulang halaman.
                        </div>
                    )}

                    {bisa.length > 0 && (
                        <motion.section
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.5,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border/60"
                        >
                            <div className="flex items-center gap-3 border-b bg-gradient-to-r from-sw-biru/[0.06] to-sw-merah/[0.06] px-3 py-3">
                                <Centang
                                    aktif={semua}
                                    sebagian={sebagian}
                                    onClick={pilihSemua}
                                    label="Pilih semua barang"
                                />
                                <Logo varian="ikon" className="h-6 w-auto" />
                                <span className="flex-1 text-sm font-bold">
                                    PT SinergiWarna
                                </span>
                                <AnimatePresence>
                                    {dipilih.length > 0 && (
                                        <motion.button
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.8 }}
                                            whileTap={{ scale: 0.92 }}
                                            onClick={hapusTerpilih}
                                            className="rounded-full bg-sw-merah/10 px-2.5 py-1 text-xs font-bold text-sw-merah transition-colors hover:bg-sw-merah hover:text-white"
                                        >
                                            Hapus ({dipilih.length})
                                        </motion.button>
                                    )}
                                </AnimatePresence>
                            </div>

                            <ul>
                                <AnimatePresence initial={false}>
                                    {bisa.map((b) => {
                                        const q = qty(b);
                                        const diskonBarang =
                                            b.d.harga_coret !== null
                                                ? Math.round(
                                                      ((b.d.harga_coret -
                                                          b.d.harga) /
                                                          b.d.harga_coret) *
                                                          100,
                                                  )
                                                : null;
                                        return (
                                            <motion.li
                                                key={b.it.varian_id}
                                                layout="position"
                                                initial={{ opacity: 0, y: 16 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{
                                                    opacity: 0,
                                                    x: -40,
                                                    height: 0,
                                                    paddingTop: 0,
                                                    paddingBottom: 0,
                                                }}
                                                transition={{
                                                    duration: 0.28,
                                                    ease: [0.22, 1, 0.36, 1],
                                                }}
                                                className={`relative flex items-center gap-3 overflow-hidden border-b p-3 last:border-b-0 ${b.it.pilih ? 'bg-sw-biru/[0.04]' : ''}`}
                                            >
                                                <span
                                                    aria-hidden
                                                    className={`absolute inset-y-0 left-0 w-1 origin-top bg-gradient-to-b from-sw-merah to-sw-biru transition-transform duration-300 ${b.it.pilih ? 'scale-y-100' : 'scale-y-0'}`}
                                                />
                                                <Centang
                                                    aktif={b.it.pilih}
                                                    onClick={() =>
                                                        setPilih(
                                                            b.it.varian_id,
                                                            !b.it.pilih,
                                                        )
                                                    }
                                                    label={`Pilih ${b.d.produk}`}
                                                />
                                                <Link
                                                    href={
                                                        b.d.slug
                                                            ? `/produk/${b.d.slug}`
                                                            : '/shop'
                                                    }
                                                    className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted md:size-28"
                                                >
                                                    <Gambar
                                                        src={b.d.gambar}
                                                        alt={b.d.produk}
                                                    />
                                                    {diskonBarang !== null && (
                                                        <span className="absolute top-0 left-0 rounded-br-lg bg-sw-merah px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                                            -{diskonBarang}%
                                                        </span>
                                                    )}
                                                </Link>
                                                <div className="flex min-h-24 min-w-0 flex-1 flex-col md:min-h-28">
                                                    <div className="line-clamp-2 text-sm leading-snug font-medium md:text-base">
                                                        {b.d.produk}
                                                    </div>
                                                    <div className="mt-0.5 w-fit rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                                                        {b.d.varian}
                                                    </div>
                                                    <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                                                        <div>
                                                            <div className="font-extrabold text-sw-merah">
                                                                {rupiah(
                                                                    b.d.harga,
                                                                )}
                                                            </div>
                                                            {b.d.harga_coret !==
                                                                null && (
                                                                <div className="text-[11px] text-muted-foreground line-through">
                                                                    {rupiah(
                                                                        b.d
                                                                            .harga_coret,
                                                                    )}
                                                                </div>
                                                            )}
                                                            {b.d.tersedia <=
                                                                5 && (
                                                                <div className="text-[11px] font-semibold text-amber-600">
                                                                    Sisa{' '}
                                                                    {
                                                                        b.d
                                                                            .tersedia
                                                                    }
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center rounded-full border bg-card shadow-sm">
                                                            <button
                                                                onClick={() =>
                                                                    q <= 1
                                                                        ? buang(
                                                                              b
                                                                                  .it
                                                                                  .varian_id,
                                                                          )
                                                                        : ubahJumlah(
                                                                              b
                                                                                  .it
                                                                                  .varian_id,
                                                                              q -
                                                                                  1,
                                                                          )
                                                                }
                                                                aria-label={
                                                                    q <= 1
                                                                        ? 'Hapus'
                                                                        : 'Kurangi'
                                                                }
                                                                className="rounded-full p-2 transition active:scale-75"
                                                            >
                                                                {q <= 1 ? (
                                                                    <Trash2 className="size-3.5 text-sw-merah" />
                                                                ) : (
                                                                    <Minus className="size-3.5" />
                                                                )}
                                                            </button>
                                                            <span
                                                                key={q}
                                                                className="hs-pop w-7 text-center text-sm font-bold"
                                                            >
                                                                {q}
                                                            </span>
                                                            <button
                                                                disabled={
                                                                    q >=
                                                                        b.d
                                                                            .tersedia ||
                                                                    q >= 99
                                                                }
                                                                onClick={() =>
                                                                    ubahJumlah(
                                                                        b.it
                                                                            .varian_id,
                                                                        q + 1,
                                                                    )
                                                                }
                                                                aria-label="Tambah"
                                                                className="rounded-full p-2 transition active:scale-75 disabled:opacity-30"
                                                            >
                                                                <Plus className="size-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.li>
                                        );
                                    })}
                                </AnimatePresence>
                            </ul>
                        </motion.section>
                    )}

                    {tidakBisa.length > 0 && (
                        <motion.section
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.5,
                                delay: 0.1,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="overflow-hidden rounded-2xl border border-dashed bg-card [background-image:repeating-linear-gradient(135deg,transparent_0_10px,var(--color-muted)_10px_11px)]"
                        >
                            <div className="border-b bg-card/90 px-4 py-2.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                                Tidak tersedia
                            </div>
                            <ul className="divide-y bg-card/90">
                                <AnimatePresence initial={false}>
                                    {tidakBisa.map((b) => (
                                        <motion.li
                                            key={b.it.varian_id}
                                            layout="position"
                                            exit={{
                                                opacity: 0,
                                                x: -40,
                                                height: 0,
                                            }}
                                            transition={{ duration: 0.25 }}
                                            className="flex items-center gap-3 overflow-hidden p-3 opacity-80"
                                        >
                                            <Centang
                                                aktif={false}
                                                disabled
                                                onClick={() => undefined}
                                                label="Tidak dapat dipilih"
                                            />
                                            <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-muted grayscale">
                                                <Gambar
                                                    src={b.d?.gambar ?? null}
                                                    alt=""
                                                />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="truncate text-sm font-medium">
                                                    {b.d?.produk ??
                                                        'Produk tidak ditemukan'}
                                                </div>
                                                <div className="text-xs text-sw-merah">
                                                    {b.d && b.d.aktif
                                                        ? 'Stok habis'
                                                        : 'Tidak tersedia'}
                                                </div>
                                            </div>
                                            <button
                                                onClick={() =>
                                                    hapusItem(b.it.varian_id)
                                                }
                                                aria-label="Hapus"
                                                className="rounded-full p-2 text-sw-merah transition active:scale-75"
                                            >
                                                <Trash2 className="size-5" />
                                            </button>
                                        </motion.li>
                                    ))}
                                </AnimatePresence>
                            </ul>
                        </motion.section>
                    )}
                </div>

                {/* Ringkasan desktop: gaya struk */}
                <motion.aside
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                        duration: 0.55,
                        delay: 0.1,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    className="hidden md:block"
                >
                    <div className="sticky top-24 drop-shadow-sm">
                        <div className="rounded-t-2xl border border-b-0 bg-card p-5">
                            <h2 className="font-bold">Ringkasan belanja</h2>
                            <div className="mt-3 flex justify-between text-sm text-muted-foreground">
                                <span>{jumlahDipilih} barang dipilih</span>
                                <span>{rupiah(total)}</span>
                            </div>
                            {hemat > 0 && (
                                <div className="mt-2 flex items-center justify-between rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-sm font-semibold text-emerald-600">
                                    <span className="flex items-center gap-1">
                                        <Sparkles className="size-3.5" /> Hemat
                                    </span>
                                    <span>{rupiah(hematTampil)}</span>
                                </div>
                            )}
                            <div className="mt-4 flex justify-between border-t border-dashed pt-4 text-lg font-extrabold">
                                <span>Total</span>
                                <span className="text-sw-merah tabular-nums">
                                    {rupiah(totalTampil)}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Ongkir dan diskon dihitung saat checkout. Barang
                                yang tidak dipilih tetap di keranjang.
                            </p>
                            <button
                                disabled={dipilih.length === 0}
                                onClick={checkout}
                                className="relative mt-4 h-12 w-full overflow-hidden rounded-full bg-gradient-to-r from-sw-merah to-sw-merah-tua text-sm font-bold text-white shadow-lg shadow-sw-merah/25 transition active:scale-[0.98] disabled:opacity-40"
                            >
                                {dipilih.length > 0 && (
                                    <span
                                        aria-hidden
                                        className="absolute inset-y-0 left-0 w-1/3 animate-kilau bg-white/25"
                                    />
                                )}
                                <span className="relative">
                                    Checkout ({jumlahDipilih})
                                </span>
                            </button>
                        </div>
                        <TepiStruk />
                    </div>
                </motion.aside>
            </div>

            {/* Bar checkout HP (di atas navbar bawah) */}
            <motion.div
                initial={{ y: 80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 28,
                    delay: 0.15,
                }}
                className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 flex items-center gap-3 border-t bg-background/95 px-4 py-2.5 backdrop-blur md:hidden"
            >
                <div className="flex items-center gap-2">
                    <Centang
                        aktif={semua}
                        sebagian={sebagian}
                        disabled={bisa.length === 0}
                        onClick={pilihSemua}
                        label="Pilih semua barang"
                    />
                    <span className="text-sm font-medium">Semua</span>
                </div>
                <div className="flex-1 text-right leading-tight">
                    <div className="text-lg font-extrabold text-sw-merah tabular-nums">
                        {rupiah(totalTampil)}
                    </div>
                    {hemat > 0 && (
                        <div className="text-[11px] font-semibold text-emerald-600">
                            Hemat {rupiah(hematTampil)}
                        </div>
                    )}
                </div>
                <button
                    disabled={dipilih.length === 0}
                    onClick={checkout}
                    className="relative h-11 overflow-hidden rounded-full bg-gradient-to-r from-sw-merah to-sw-merah-tua px-6 text-sm font-bold text-white shadow-lg shadow-sw-merah/30 transition active:scale-95 disabled:opacity-40"
                >
                    {dipilih.length > 0 && (
                        <span
                            aria-hidden
                            className="absolute inset-y-0 left-0 w-1/3 animate-kilau bg-white/25"
                        />
                    )}
                    <span className="relative">Checkout ({jumlahDipilih})</span>
                </button>
            </motion.div>
            <div className="h-36 md:hidden" />
        </>
    );
}

Keranjang.layout = (page: ReactNode) => (
    <StoreLayout header="judul" judul="Keranjang" kembali="/shop">
        {page}
    </StoreLayout>
);
