import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    Clock,
    Layers,
    Plus,
    ShoppingBag,
    Wallet,
} from 'lucide-react';
import { motion } from 'motion/react';
import { ReactNode, useRef } from 'react';
import AngkaNaik from '@/components/admin/angka-naik';
import GrafikPenjualan, { Titik } from '@/components/admin/grafik-penjualan';
import { Card, StatusBadge, rupiah } from '@/components/admin/ui';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import { useIzin } from '@/hooks/use-izin';
import AdminLayout from '@/layouts/admin-layout';
import { gsap, kurangiGerak, useGSAP } from '@/lib/gerak';

type Props = {
    stat: {
        omzet_hari_ini: number | null;
        tren: number | null;
        pesanan_hari_ini: number | null;
        perlu_diproses: number;
        menunggu_bayar: number;
        stok_menipis: number;
    };
    grafik: Titik[];
    terlaris: {
        produk_id: number;
        nama_produk: string;
        qty: string;
        omzet: string;
    }[];
    terbaru: {
        id: number;
        nomor_pesanan: string;
        nama_penerima: string;
        total_bayar: string;
        status: string;
    }[];
    stokMenipis: {
        id: number;
        produk: string;
        varian: string;
        tersedia: number;
        minimum: number;
    }[];
};

function Stat({
    judul,
    nilai,
    ikon,
    warna,
    info,
    href,
}: {
    judul: string;
    nilai: number;
    ikon: ReactNode;
    warna: string;
    info?: ReactNode;
    href?: string;
}) {
    const isi = (
        <Card className="group h-full p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg sm:p-5">
            <div className="flex items-start justify-between gap-3">
                <div className="text-sm text-muted-foreground">{judul}</div>
                <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition duration-300 group-hover:scale-110 group-hover:-rotate-6 ${warna}`}
                >
                    {ikon}
                </div>
            </div>
            <div className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                <AngkaNaik nilai={nilai} />
            </div>
            {info && (
                <div className="mt-1 text-xs text-muted-foreground">{info}</div>
            )}
        </Card>
    );
    return href ? (
        <Link href={href} className="block h-full">
            {isi}
        </Link>
    ) : (
        isi
    );
}

export default function Dashboard({
    stat,
    grafik,
    terlaris,
    terbaru,
    stokMenipis,
}: Props) {
    const { can } = useIzin();
    const { props } = usePage<{ auth: { user: { name: string } } }>();
    const nama = props.auth.user.name.split(' ')[0];
    const totalMinggu = grafik.reduce((a, d) => a + d.total, 0);
    const maxQty = Math.max(...terlaris.map((t) => Number(t.qty)), 1);
    const naik = (stat.tren ?? 0) >= 0;
    const daftarTerlaris = useRef<HTMLOListElement>(null);

    /* GSAP + ScrollTrigger: batang produk terlaris tumbuh saat terlihat */
    useGSAP(
        () => {
            if (kurangiGerak()) return;
            gsap.utils
                .toArray<HTMLElement>('.batang-terlaris')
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
        { scope: daftarTerlaris, dependencies: [terlaris] },
    );

    return (
        <>
            <Head title="Dashboard Admin" />

            <Muncul y={16}>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                            Halo, {nama} 👋
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Ringkasan toko hari ini.
                        </p>
                    </div>
                    <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                        {can('produk.tambah') && (
                            <Link
                                href="/admin/produk/create"
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 active:scale-95 sm:flex-none"
                            >
                                <Plus className="size-4" /> Produk baru
                            </Link>
                        )}
                        {can('stok.ubah') && (
                            <Link
                                href="/admin/stok"
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border bg-card px-4 py-2 text-sm font-medium transition hover:bg-muted active:scale-95 sm:flex-none"
                            >
                                <Layers className="size-4" /> Kelola stok
                            </Link>
                        )}
                    </div>
                </div>
            </Muncul>

            {/* Kartu statistik */}
            <Daftar className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                {stat.omzet_hari_ini !== null && (
                    <Butir className="h-full">
                        <div className="relative h-full overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 p-4 text-white shadow-lg shadow-blue-600/25 sm:p-5">
                            <div
                                aria-hidden
                                className="absolute -top-6 -right-6 size-28 rounded-full bg-white/10"
                            />
                            <div
                                aria-hidden
                                className="absolute right-10 -bottom-10 size-24 rounded-full bg-indigo-300/20 blur-xl"
                            />
                            <div className="relative flex items-start justify-between">
                                <div className="text-sm text-blue-100">
                                    Omzet hari ini
                                </div>
                                <div className="flex size-10 items-center justify-center rounded-xl bg-white/15">
                                    <Wallet className="size-5" />
                                </div>
                            </div>
                            <div className="relative mt-3 text-2xl font-bold tracking-tight break-words sm:text-3xl">
                                <AngkaNaik
                                    nilai={stat.omzet_hari_ini}
                                    format={(n) => rupiah(Math.round(n))}
                                />
                            </div>
                            <div className="relative mt-1 flex items-center gap-1 text-xs text-blue-100">
                                {stat.tren !== null ? (
                                    <>
                                        {naik ? (
                                            <ArrowUpRight className="size-3.5" />
                                        ) : (
                                            <ArrowDownRight className="size-3.5" />
                                        )}
                                        {Math.abs(stat.tren)}% dibanding kemarin
                                    </>
                                ) : (
                                    <>
                                        {stat.pesanan_hari_ini} pesanan dibayar
                                        hari ini
                                    </>
                                )}
                            </div>
                        </div>
                    </Butir>
                )}
                <Butir className="h-full">
                    <Stat
                        judul="Perlu diproses"
                        nilai={stat.perlu_diproses}
                        href="/admin/pesanan"
                        ikon={<ShoppingBag className="size-5" />}
                        warna="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                        info="Pesanan sudah dibayar"
                    />
                </Butir>
                <Butir className="h-full">
                    <Stat
                        judul="Menunggu pembayaran"
                        nilai={stat.menunggu_bayar}
                        href="/admin/pesanan"
                        ikon={<Clock className="size-5" />}
                        warna="bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        info="Belum dibayar pembeli"
                    />
                </Butir>
                <Butir className="h-full">
                    <Stat
                        judul="Stok menipis"
                        nilai={stat.stok_menipis}
                        href="/admin/stok"
                        ikon={<AlertTriangle className="size-5" />}
                        warna={
                            stat.stok_menipis > 0
                                ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        }
                        info={
                            stat.stok_menipis > 0
                                ? 'Segera restok'
                                : 'Semua stok aman'
                        }
                    />
                </Butir>
            </Daftar>

            {/* Grafik + terlaris */}
            {can('laporan.penjualan') && (
                <div className="mt-6 grid gap-4 sm:gap-6 lg:grid-cols-3">
                    <Muncul className="lg:col-span-2">
                        <Card className="h-full p-4 sm:p-5">
                            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                                <div>
                                    <h2 className="font-semibold">
                                        Penjualan 7 hari terakhir
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Berdasarkan tanggal pembayaran
                                    </p>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs text-muted-foreground">
                                        Total
                                    </div>
                                    <div className="text-lg font-bold">
                                        {rupiah(totalMinggu)}
                                    </div>
                                </div>
                            </div>
                            <div className="min-w-0 overflow-hidden">
                                <GrafikPenjualan data={grafik} />
                            </div>
                        </Card>
                    </Muncul>

                    <Muncul delay={0.08}>
                        <Card className="h-full p-4 sm:p-5">
                            <h2 className="font-semibold">Produk terlaris</h2>
                            <p className="mb-4 text-xs text-muted-foreground">
                                30 hari terakhir
                            </p>
                            {terlaris.length === 0 ? (
                                <div className="py-10 text-center text-sm text-muted-foreground">
                                    Belum ada data penjualan
                                </div>
                            ) : (
                                <ol ref={daftarTerlaris} className="space-y-4">
                                    {terlaris.map((t, i) => (
                                        <li key={t.produk_id}>
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600/10 text-xs font-bold text-blue-700 dark:text-blue-300">
                                                    {i + 1}
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <div className="truncate text-sm font-medium">
                                                        {t.nama_produk}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {t.qty} terjual ·{' '}
                                                        {rupiah(t.omzet)}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mt-1.5 ml-9 h-1.5 overflow-hidden rounded-full bg-muted">
                                                <div
                                                    className="batang-terlaris h-full origin-left rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                                                    style={{
                                                        width: `${(Number(t.qty) / maxQty) * 100}%`,
                                                    }}
                                                />
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </Card>
                    </Muncul>
                </div>
            )}

            {/* Pesanan terbaru + stok menipis */}
            <div className="mt-6 grid gap-4 sm:gap-6 lg:grid-cols-3">
                {can('pesanan.lihat') && (
                    <Muncul className="lg:col-span-2">
                        <Card className="h-full overflow-hidden">
                            <div className="flex items-center justify-between p-4 pb-3 sm:p-5 sm:pb-3">
                                <h2 className="font-semibold">
                                    Pesanan terbaru
                                </h2>
                                <Link
                                    href="/admin/pesanan"
                                    className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                                >
                                    Lihat semua
                                </Link>
                            </div>

                            {terbaru.length === 0 && (
                                <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                                    Belum ada pesanan
                                </div>
                            )}

                            {/* HP: daftar kartu */}
                            {terbaru.length > 0 && (
                                <Daftar
                                    className="divide-y border-t sm:hidden"
                                    jeda={0.05}
                                >
                                    {terbaru.map((p) => (
                                        <Butir key={p.id}>
                                            <div className="flex items-center justify-between gap-3 px-4 py-3">
                                                <div className="min-w-0">
                                                    <div className="truncate text-sm font-semibold">
                                                        {p.nomor_pesanan}
                                                    </div>
                                                    <div className="truncate text-xs text-muted-foreground">
                                                        {p.nama_penerima}
                                                    </div>
                                                </div>
                                                <div className="shrink-0 text-right">
                                                    <div className="text-sm font-bold">
                                                        {rupiah(p.total_bayar)}
                                                    </div>
                                                    <div className="mt-1">
                                                        <StatusBadge
                                                            status={p.status}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </Butir>
                                    ))}
                                </Daftar>
                            )}

                            {/* Tablet & desktop: tabel */}
                            {terbaru.length > 0 && (
                                <div className="hidden overflow-x-auto sm:block">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
                                            <tr>
                                                <th className="px-5 py-2.5 font-medium">
                                                    No. Pesanan
                                                </th>
                                                <th className="px-5 py-2.5 font-medium">
                                                    Penerima
                                                </th>
                                                <th className="px-5 py-2.5 font-medium">
                                                    Total
                                                </th>
                                                <th className="px-5 py-2.5 font-medium">
                                                    Status
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {terbaru.map((p, i) => (
                                                <motion.tr
                                                    key={p.id}
                                                    initial={{
                                                        opacity: 0,
                                                        x: -12,
                                                    }}
                                                    whileInView={{
                                                        opacity: 1,
                                                        x: 0,
                                                    }}
                                                    viewport={{ once: true }}
                                                    transition={{
                                                        duration: 0.35,
                                                        delay: i * 0.04,
                                                    }}
                                                    className="border-t transition hover:bg-muted/40"
                                                >
                                                    <td className="px-5 py-3 font-medium">
                                                        {p.nomor_pesanan}
                                                    </td>
                                                    <td className="px-5 py-3">
                                                        {p.nama_penerima}
                                                    </td>
                                                    <td className="px-5 py-3">
                                                        {rupiah(p.total_bayar)}
                                                    </td>
                                                    <td className="px-5 py-3">
                                                        <StatusBadge
                                                            status={p.status}
                                                        />
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </Card>
                    </Muncul>
                )}

                {can('stok.lihat') && (
                    <Muncul delay={0.08}>
                        <Card className="h-full p-4 sm:p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="font-semibold">Stok menipis</h2>
                                <Link
                                    href="/admin/stok"
                                    className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                                >
                                    Kelola
                                </Link>
                            </div>
                            {stokMenipis.length === 0 ? (
                                <div className="py-10 text-center text-sm text-muted-foreground">
                                    Semua stok aman
                                </div>
                            ) : (
                                <Daftar className="space-y-3" jeda={0.06}>
                                    {stokMenipis.map((s) => (
                                        <Butir key={s.id}>
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-600 dark:text-red-400">
                                                    <AlertTriangle className="size-4" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="truncate text-sm font-medium">
                                                        {s.produk}
                                                    </div>
                                                    <div className="truncate text-xs text-muted-foreground">
                                                        {s.varian}
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-sm font-bold text-red-600 dark:text-red-400">
                                                        {s.tersedia}
                                                    </div>
                                                    <div className="text-[11px] text-muted-foreground">
                                                        min {s.minimum}
                                                    </div>
                                                </div>
                                            </div>
                                        </Butir>
                                    ))}
                                </Daftar>
                            )}
                        </Card>
                    </Muncul>
                )}
            </div>
        </>
    );
}

Dashboard.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
