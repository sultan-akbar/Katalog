import { Head, Link, router } from '@inertiajs/react';
import { ChevronRight, Clock, Package, ReceiptText } from 'lucide-react';
import { motion } from 'motion/react';
import { ReactNode } from 'react';
import { Muncul } from '@/components/toko/gerak';
import {
    GayaHias,
    Hitung,
    JejakPesanan,
    langkahPesanan,
} from '@/components/toko/hias';
import StoreLayout from '@/layouts/store-layout';
import { rupiah } from '@/lib/format';
import { STATUS_PESANAN } from '@/lib/pesanan';

type Row = {
    nomor: string;
    status: string;
    tanggal: string;
    total: number;
    jumlah_item: number;
    sisa: number;
    batas: string | null;
    pertama: {
        nama: string;
        varian: string | null;
        jumlah: number;
        gambar: string | null;
    } | null;
};
type Props = {
    pesanan: Row[];
    tab: string;
    lanjut: string | null;
    sebelumnya: string | null;
    perlu: { belum_bayar: number; dikirim: number };
};

const TAB: [string, string][] = [
    ['semua', 'Semua'],
    ['belum_bayar', 'Belum bayar'],
    ['diproses', 'Diproses'],
    ['dikirim', 'Dikirim'],
    ['selesai', 'Selesai'],
    ['batal', 'Batal'],
];

const KOSONG: Record<string, { judul: string; teks: string }> = {
    semua: {
        judul: 'Belum ada pesanan',
        teks: 'Pesanan pertamamu akan muncul di sini.',
    },
    belum_bayar: {
        judul: 'Tidak ada tagihan',
        teks: 'Semua pesananmu sudah dibayar.',
    },
    diproses: {
        judul: 'Tidak ada pesanan diproses',
        teks: 'Pesanan yang sedang disiapkan tampil di sini.',
    },
    dikirim: {
        judul: 'Belum ada yang dikirim',
        teks: 'Pesanan dalam perjalanan akan tampil di sini.',
    },
    selesai: {
        judul: 'Belum ada pesanan selesai',
        teks: 'Riwayat pesanan yang sudah diterima ada di sini.',
    },
    batal: {
        judul: 'Tidak ada pesanan batal',
        teks: 'Pesanan yang dibatalkan akan tampil di sini.',
    },
};

/* warna garis di sisi kiri kartu mengikuti tahap pesanan */
function warnaGaris(status: string) {
    const c = langkahPesanan(status);
    if (c < 0) return 'bg-muted-foreground/40';
    if (c === 0) return 'bg-amber-500';
    if (c === 4) return 'bg-emerald-500';
    return 'bg-gradient-to-b from-sw-merah to-sw-biru';
}

export default function PesananSaya({
    pesanan,
    tab,
    lanjut,
    sebelumnya,
    perlu,
}: Props) {
    const badge = (k: string) =>
        k === 'belum_bayar'
            ? perlu.belum_bayar
            : k === 'dikirim'
              ? perlu.dikirim
              : 0;
    const kosong = KOSONG[tab] ?? KOSONG.semua;

    return (
        <>
            <Head title="Pesanan saya" />
            <GayaHias />

            <div className="sticky top-14 z-30 border-b bg-background/95 backdrop-blur md:top-16">
                <div className="mx-auto flex max-w-2xl [scrollbar-width:none] gap-1 overflow-x-auto px-3 [&::-webkit-scrollbar]:hidden">
                    {TAB.map(([k, l]) => (
                        <button
                            key={k}
                            onClick={() =>
                                router.get(
                                    '/pesanan-saya',
                                    k === 'semua' ? {} : { tab: k },
                                    { preserveScroll: false },
                                )
                            }
                            className={`relative shrink-0 px-4 py-3 text-sm font-bold transition-colors ${tab === k ? 'text-sw-biru' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            {l}
                            {badge(k) > 0 && (
                                <span
                                    key={badge(k)}
                                    className="hs-pop ml-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-sw-merah px-1.5 text-[10px] font-extrabold text-white"
                                >
                                    {badge(k)}
                                </span>
                            )}
                            {tab === k && (
                                <motion.span
                                    layoutId="garis-tab-pesanan"
                                    transition={{
                                        type: 'spring',
                                        stiffness: 500,
                                        damping: 38,
                                    }}
                                    className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-sw-merah to-sw-biru"
                                />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mx-auto max-w-xl space-y-3 p-3 md:max-w-2xl md:py-6">
                {pesanan.length === 0 && (
                    <Muncul>
                        <div className="flex flex-col items-center px-6 py-20 text-center">
                            <div className="relative">
                                <span className="hs-goyang flex size-24 items-center justify-center rounded-3xl bg-gradient-to-br from-sw-biru/15 to-sw-merah/15">
                                    <ReceiptText className="size-11 text-sw-biru" />
                                </span>
                                <span className="absolute -top-2 -right-2 size-4 rounded-full bg-sw-merah shadow-lg" />
                                <span className="absolute -bottom-1 -left-3 size-3 rounded-full bg-sw-biru shadow-lg" />
                            </div>
                            <div className="mt-5 text-lg font-extrabold tracking-tight">
                                {kosong.judul}
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {kosong.teks}
                            </p>
                            <Link
                                href="/shop"
                                className="mt-5 rounded-full bg-gradient-to-r from-sw-merah to-sw-merah-tua px-8 py-3 text-sm font-bold text-white shadow-lg shadow-sw-merah/25 transition active:scale-95"
                            >
                                Mulai belanja
                            </Link>
                        </div>
                    </Muncul>
                )}

                {pesanan.map((p, idx) => {
                    const s = STATUS_PESANAN[p.status] ?? {
                        label: p.status,
                        cls: 'bg-muted',
                    };
                    const bayar = p.status === 'menunggu_pembayaran';
                    return (
                        <motion.div
                            key={p.nomor}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-40px' }}
                            transition={{
                                duration: 0.5,
                                ease: [0.22, 1, 0.36, 1],
                                delay: Math.min(idx, 4) * 0.05,
                            }}
                        >
                            <Link
                                href={`/pesanan-saya/${p.nomor}`}
                                className="group relative block overflow-hidden rounded-2xl border bg-card shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_24px_-14px_rgba(15,42,92,0.45)] active:scale-[0.99]"
                            >
                                <span
                                    aria-hidden
                                    className={`absolute inset-y-0 left-0 w-1 ${warnaGaris(p.status)}`}
                                />
                                <div className="p-4 pl-5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="truncate text-sm font-bold">
                                                {p.nomor}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {p.tanggal}
                                            </div>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${s.cls}`}
                                        >
                                            {s.label}
                                        </span>
                                    </div>

                                    {p.pertama && (
                                        <div className="mt-3 flex gap-3">
                                            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted md:size-20">
                                                {p.pertama.gambar ? (
                                                    <img
                                                        src={p.pertama.gambar}
                                                        alt=""
                                                        className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <span className="flex size-full items-center justify-center text-muted-foreground">
                                                        <Package className="size-5" />
                                                    </span>
                                                )}
                                                {p.sisa > 0 && (
                                                    <span className="absolute right-0 bottom-0 rounded-tl-lg bg-black/65 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                                        +{p.sisa}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1 text-sm">
                                                <div className="line-clamp-2 font-medium">
                                                    {p.pertama.nama}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {p.pertama.varian} · x
                                                    {p.pertama.jumlah}
                                                </div>
                                                {p.sisa > 0 && (
                                                    <div className="text-xs text-muted-foreground">
                                                        dan {p.sisa} produk
                                                        lainnya
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {langkahPesanan(p.status) >= 0 && (
                                        <div className="mt-4 px-0.5">
                                            <JejakPesanan status={p.status} />
                                        </div>
                                    )}

                                    <div className="mt-3 flex items-center justify-between border-t border-dashed pt-3 text-sm">
                                        <span className="text-muted-foreground">
                                            {p.jumlah_item} barang · Total
                                        </span>
                                        <span className="flex items-center font-extrabold text-sw-merah">
                                            {rupiah(p.total)}{' '}
                                            <ChevronRight className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1" />
                                        </span>
                                    </div>

                                    {bayar && (
                                        <div className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                                            <Clock className="size-3.5" />
                                            Selesaikan pembayaran
                                            {p.batas && (
                                                <>
                                                    {' '}
                                                    dalam{' '}
                                                    <Hitung batas={p.batas} />
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </Link>
                        </motion.div>
                    );
                })}

                {(lanjut || sebelumnya) && (
                    <Muncul y={12}>
                        <div className="flex justify-between pt-2">
                            {sebelumnya ? (
                                <Link
                                    href={sebelumnya}
                                    className="rounded-full border bg-card px-5 py-2 text-sm font-semibold transition hover:border-sw-biru hover:text-sw-biru active:scale-95"
                                >
                                    ‹ Sebelumnya
                                </Link>
                            ) : (
                                <span />
                            )}
                            {lanjut && (
                                <Link
                                    href={lanjut}
                                    className="rounded-full border bg-card px-5 py-2 text-sm font-semibold transition hover:border-sw-biru hover:text-sw-biru active:scale-95"
                                >
                                    Berikutnya ›
                                </Link>
                            )}
                        </div>
                    </Muncul>
                )}
            </div>
        </>
    );
}

PesananSaya.layout = (page: ReactNode) => (
    <StoreLayout header="judul" judul="Pesanan saya" kembali="/akun">
        {page}
    </StoreLayout>
);
