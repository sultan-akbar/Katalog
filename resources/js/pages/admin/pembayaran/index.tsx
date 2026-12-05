import { Head, Link, router } from '@inertiajs/react';
import {
    Banknote,
    CheckCircle2,
    Download,
    Landmark,
    Percent,
    Search,
    Wallet,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, ReactNode, useRef, useState } from 'react';
import AngkaNaik from '@/components/admin/angka-naik';
import FilterPeriode from '@/components/admin/filter-periode';
import GrafikPenjualan, { Titik } from '@/components/admin/grafik-penjualan';
import { StateKosong } from '@/components/admin/kontrol';
import {
    Card,
    Pagination,
    Paginator,
    inputCls,
    rupiah,
} from '@/components/admin/ui';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import AdminLayout from '@/layouts/admin-layout';
import { gsap, kurangiGerak, useGSAP } from '@/lib/gerak';

type Row = {
    id: number;
    pesanan_id: number;
    nomor_pesanan: string;
    referensi: string | null;
    metode: string;
    jumlah: number;
    fee: number;
    diterima: number | null;
    status: string;
    waktu: string;
};
type Filter = {
    dari: string;
    sampai: string;
    status: string;
    metode: string;
    q: string;
};
type Props = {
    filter: Filter;
    ringkasan: {
        trx: number;
        kotor: number;
        fee_merchant: number;
        fee_pelanggan: number;
        bersih: number;
    };
    status: Record<string, number>;
    perMetode: {
        kode: string;
        nama: string;
        trx: number;
        kotor: number;
        fee: number;
        bersih: number;
    }[];
    grafik: Titik[];
    metodeOpsi: string[];
    pembayaran: Paginator<Row>;
};

const STATUS: Record<string, [string, string]> = {
    belum_dibayar: [
        'Belum dibayar',
        'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    ],
    dibayar: [
        'Dibayar',
        'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    ],
    kedaluwarsa: [
        'Kedaluwarsa',
        'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400',
    ],
    gagal: ['Gagal', 'bg-red-500/10 text-red-700 dark:text-red-400'],
    dikembalikan: [
        'Dikembalikan',
        'bg-orange-500/10 text-orange-700 dark:text-orange-400',
    ],
};

function Lencana({ status }: { status: string }) {
    const [label, cls] = STATUS[status] ?? [
        status,
        'bg-muted text-muted-foreground',
    ];
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}
        >
            {label}
        </span>
    );
}

function Kartu({
    judul,
    nilai,
    info,
    ikon,
    warna,
}: {
    judul: string;
    nilai: ReactNode;
    info?: string;
    ikon: ReactNode;
    warna: string;
}) {
    return (
        <Card className="group h-full p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg sm:p-5">
            <div className="flex items-start justify-between gap-3">
                <div className="text-sm text-muted-foreground">{judul}</div>
                <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition duration-300 group-hover:scale-110 group-hover:-rotate-6 ${warna}`}
                >
                    {ikon}
                </div>
            </div>
            <div className="mt-3 text-xl font-bold tracking-tight break-words sm:text-2xl">
                {nilai}
            </div>
            {info && (
                <div className="mt-1 text-xs text-muted-foreground">{info}</div>
            )}
        </Card>
    );
}

export default function Pembayaran({
    filter,
    ringkasan: r,
    status,
    perMetode,
    grafik,
    metodeOpsi,
    pembayaran,
}: Props) {
    const [f, setF] = useState({
        status: filter.status,
        metode: filter.metode,
        q: filter.q,
    });
    const daftarMetode = useRef<HTMLUListElement>(null);
    const maks = Math.max(...perMetode.map((m) => m.kotor), 1);

    /* GSAP + ScrollTrigger: batang per metode tumbuh saat terlihat */
    useGSAP(
        () => {
            if (kurangiGerak()) return;
            gsap.utils
                .toArray<HTMLElement>('.batang-metode')
                .forEach((el, i) => {
                    gsap.fromTo(
                        el,
                        { scaleX: 0 },
                        {
                            scaleX: 1,
                            duration: 1,
                            delay: i * 0.08,
                            ease: 'power3.out',
                            transformOrigin: 'left center',
                            scrollTrigger: {
                                trigger: el,
                                start: 'top 96%',
                                once: true,
                            },
                        },
                    );
                });
        },
        { scope: daftarMetode, dependencies: [perMetode] },
    );

    const kirim = (nilai: typeof f) => {
        const q = Object.fromEntries(
            Object.entries({
                dari: filter.dari,
                sampai: filter.sampai,
                ...nilai,
            }).filter(([, v]) => v !== ''),
        );
        router.get('/admin/pembayaran', q, {
            preserveState: true,
            replace: true,
        });
    };
    const terapkan = (e: FormEvent) => {
        e.preventDefault();
        kirim(f);
    };

    const exportUrl = `/admin/pembayaran/export?${new URLSearchParams(
        Object.fromEntries(
            Object.entries({ ...filter, ...f }).filter(([, v]) => v !== ''),
        ),
    ).toString()}`;

    return (
        <>
            <Head title="Pembayaran" />

            <Muncul y={12}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                            <Wallet className="size-5" />
                        </span>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                Pembayaran
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Laporan uang masuk lewat payment gateway
                                (Tripay).
                            </p>
                        </div>
                    </div>
                    <a
                        href={exportUrl}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border bg-card px-4 py-2 text-sm font-medium transition hover:bg-muted active:scale-95 sm:w-auto"
                    >
                        <Download className="size-4" /> Export Excel
                    </a>
                </div>
            </Muncul>

            <FilterPeriode
                url="/admin/pembayaran"
                dari={filter.dari}
                sampai={filter.sampai}
                params={{ status: f.status, metode: f.metode, q: f.q }}
            />

            <Daftar className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                <Butir className="h-full">
                    <Kartu
                        judul="Total pembayaran masuk"
                        nilai={
                            <AngkaNaik
                                nilai={r.kotor}
                                format={(n) => rupiah(Math.round(n))}
                            />
                        }
                        ikon={<Banknote className="size-5" />}
                        warna="bg-blue-500/10 text-blue-600 dark:text-blue-400"
                        info="Dibayar pembeli"
                    />
                </Butir>
                <Butir className="h-full">
                    <Kartu
                        judul="Biaya payment gateway"
                        nilai={
                            <AngkaNaik
                                nilai={r.fee_merchant}
                                format={(n) => rupiah(Math.round(n))}
                            />
                        }
                        ikon={<Percent className="size-5" />}
                        warna="bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        info={
                            r.fee_pelanggan > 0
                                ? `+ ${rupiah(r.fee_pelanggan)} ditanggung pembeli`
                                : 'Ditanggung toko'
                        }
                    />
                </Butir>
                <Butir className="h-full">
                    <Kartu
                        judul="Diterima bersih"
                        nilai={
                            <AngkaNaik
                                nilai={r.bersih}
                                format={(n) => rupiah(Math.round(n))}
                            />
                        }
                        ikon={<Landmark className="size-5" />}
                        warna="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        info="Setelah dipotong fee"
                    />
                </Butir>
                <Butir className="h-full">
                    <Kartu
                        judul="Transaksi berhasil"
                        nilai={<AngkaNaik nilai={r.trx} />}
                        ikon={<CheckCircle2 className="size-5" />}
                        warna="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                        info={
                            r.trx > 0
                                ? `Rata-rata ${rupiah(r.kotor / r.trx)}`
                                : undefined
                        }
                    />
                </Butir>
            </Daftar>

            <div className="mt-6 grid gap-4 sm:gap-6 lg:grid-cols-3">
                <Muncul className="lg:col-span-2">
                    <Card className="h-full p-4 sm:p-5">
                        <h2 className="font-semibold">Uang masuk harian</h2>
                        <p className="mb-4 text-xs text-muted-foreground">
                            Berdasarkan tanggal pembayaran
                        </p>
                        <div className="min-w-0 overflow-hidden">
                            <GrafikPenjualan data={grafik} satuan="transaksi" />
                        </div>
                    </Card>
                </Muncul>

                <Muncul delay={0.08}>
                    <Card className="h-full p-4 sm:p-5">
                        <h2 className="mb-3 font-semibold">Per metode</h2>
                        {perMetode.length === 0 ? (
                            <div className="py-10 text-center text-sm text-muted-foreground">
                                Belum ada transaksi
                            </div>
                        ) : (
                            <ul ref={daftarMetode} className="space-y-3">
                                {perMetode.map((m) => (
                                    <li
                                        key={m.kode}
                                        className="rounded-xl bg-muted/50 p-3"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="truncate text-sm font-medium">
                                                {m.nama}
                                            </span>
                                            <span className="shrink-0 text-sm font-semibold">
                                                {rupiah(m.kotor)}
                                            </span>
                                        </div>
                                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                                            <div
                                                className="batang-metode h-full origin-left rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                                                style={{
                                                    width: `${(m.kotor / maks) * 100}%`,
                                                }}
                                            />
                                        </div>
                                        <div className="mt-1.5 flex flex-wrap justify-between gap-x-2 text-xs text-muted-foreground">
                                            <span>
                                                {m.trx} transaksi · fee{' '}
                                                {rupiah(m.fee)}
                                            </span>
                                            <span>
                                                bersih {rupiah(m.bersih)}
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Card>
                </Muncul>
            </div>

            <Daftar className="mt-6 mb-3 flex flex-wrap gap-2" jeda={0.05}>
                {Object.entries(STATUS).map(([k, [label, cls]]) => (
                    <Butir key={k}>
                        <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${cls}`}
                        >
                            {label}: {status[k] ?? 0}
                        </span>
                    </Butir>
                ))}
            </Daftar>

            <form
                onSubmit={terapkan}
                className="mb-4 grid gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end"
            >
                <div className="relative sm:col-span-2 lg:w-80">
                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        className={`${inputCls} pl-9`}
                        placeholder="Cari no. pesanan / referensi..."
                        value={f.q}
                        onChange={(e) => setF({ ...f, q: e.target.value })}
                    />
                </div>
                <select
                    className={`${inputCls} lg:max-w-[180px]`}
                    value={f.status}
                    onChange={(e) => setF({ ...f, status: e.target.value })}
                >
                    <option value="">Semua status</option>
                    {Object.entries(STATUS).map(([k, [label]]) => (
                        <option key={k} value={k}>
                            {label}
                        </option>
                    ))}
                </select>
                <select
                    className={`${inputCls} lg:max-w-[180px]`}
                    value={f.metode}
                    onChange={(e) => setF({ ...f, metode: e.target.value })}
                >
                    <option value="">Semua metode</option>
                    {metodeOpsi.map((m) => (
                        <option key={m} value={m}>
                            {m}
                        </option>
                    ))}
                </select>
                <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 active:scale-95 sm:col-span-2 lg:col-span-1">
                    Terapkan
                </button>
            </form>

            {pembayaran.data.length === 0 ? (
                <Card>
                    <StateKosong
                        ikon={Wallet}
                        judul="Tidak ada transaksi"
                        teks="Coba ubah periode atau filter."
                    />
                </Card>
            ) : (
                <>
                    {/* HP & tablet: kartu */}
                    <Daftar
                        className="grid gap-3 sm:grid-cols-2 lg:hidden"
                        jeda={0.05}
                    >
                        {pembayaran.data.map((p) => (
                            <Butir key={p.id}>
                                <div className="rounded-2xl border bg-card p-4 shadow-sm">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <Link
                                                href={`/admin/pesanan/${p.pesanan_id}`}
                                                className="block truncate font-semibold text-blue-600 dark:text-blue-400"
                                            >
                                                {p.nomor_pesanan}
                                            </Link>
                                            <div className="truncate text-xs text-muted-foreground">
                                                {p.referensi ?? p.metode}
                                            </div>
                                        </div>
                                        <Lencana status={p.status} />
                                    </div>
                                    <div className="mt-3 text-xl font-bold">
                                        {rupiah(p.jumlah)}
                                    </div>
                                    <div className="mt-2 grid grid-cols-2 gap-2 border-t border-dashed pt-2 text-xs">
                                        <div>
                                            <div className="text-muted-foreground">
                                                Fee
                                            </div>
                                            <div className="text-sm">
                                                {rupiah(p.fee)}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-muted-foreground">
                                                Diterima
                                            </div>
                                            <div className="text-sm font-medium">
                                                {p.diterima !== null
                                                    ? rupiah(p.diterima)
                                                    : '-'}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-2 flex justify-between gap-2 text-xs text-muted-foreground">
                                        <span>{p.metode}</span>
                                        <span>{p.waktu}</span>
                                    </div>
                                </div>
                            </Butir>
                        ))}
                    </Daftar>

                    {/* Desktop: tabel */}
                    <Muncul className="hidden lg:block">
                        <Card className="overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">
                                                Waktu
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Pesanan
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Metode
                                            </th>
                                            <th className="px-5 py-3 text-right font-medium">
                                                Jumlah
                                            </th>
                                            <th className="px-5 py-3 text-right font-medium">
                                                Fee
                                            </th>
                                            <th className="px-5 py-3 text-right font-medium">
                                                Diterima
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pembayaran.data.map((p, i) => (
                                            <motion.tr
                                                key={p.id}
                                                initial={{ opacity: 0, x: -12 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{
                                                    duration: 0.3,
                                                    delay:
                                                        Math.min(i, 10) * 0.03,
                                                }}
                                                className="border-t transition hover:bg-muted/40"
                                            >
                                                <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">
                                                    {p.waktu}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <Link
                                                        href={`/admin/pesanan/${p.pesanan_id}`}
                                                        className="font-medium text-blue-600 dark:text-blue-400"
                                                    >
                                                        {p.nomor_pesanan}
                                                    </Link>
                                                    {p.referensi && (
                                                        <div className="text-xs text-muted-foreground">
                                                            {p.referensi}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3">
                                                    {p.metode}
                                                </td>
                                                <td className="px-5 py-3 text-right font-medium">
                                                    {rupiah(p.jumlah)}
                                                </td>
                                                <td className="px-5 py-3 text-right text-muted-foreground">
                                                    {rupiah(p.fee)}
                                                </td>
                                                <td className="px-5 py-3 text-right">
                                                    {p.diterima !== null
                                                        ? rupiah(p.diterima)
                                                        : '-'}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <Lencana
                                                        status={p.status}
                                                    />
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </Muncul>
                </>
            )}
            <Pagination links={pembayaran.links} />
        </>
    );
}

Pembayaran.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
