import { Head } from '@inertiajs/react';
import {
    ArrowDownRight,
    ArrowUpRight,
    Download,
    Percent,
    Receipt,
    ShoppingBag,
    Wallet,
} from 'lucide-react';
import { ReactNode } from 'react';
import FilterPeriode from '@/components/admin/filter-periode';
import GrafikPenjualan, { Titik } from '@/components/admin/grafik-penjualan';
import { Card, rupiah } from '@/components/admin/ui';
import AdminLayout from '@/layouts/admin-layout';

type Props = {
    filter: { dari: string; sampai: string };
    ringkasan: {
        pesanan: number;
        kotor: number;
        diskon: number;
        ongkir: number;
        biaya: number;
        total: number;
        hpp: number;
        laba: number;
        rata: number;
        tren: number | null;
    };
    grafik: Titik[];
    harian: {
        tanggal: string;
        pesanan: number;
        kotor: number;
        diskon: number;
        ongkir: number;
        total: number;
        hpp: number;
        laba: number;
    }[];
    terlaris: {
        produk_id: number;
        nama: string;
        qty: number;
        omzet: number;
        laba: number;
    }[];
    kategori: { nama: string; qty: number; omzet: number }[];
};

function Kartu({
    judul,
    nilai,
    info,
    ikon,
    warna,
}: {
    judul: string;
    nilai: ReactNode;
    info?: ReactNode;
    ikon: ReactNode;
    warna: string;
}) {
    return (
        <Card className="p-5">
            <div className="flex items-start justify-between">
                <div className="text-sm text-muted-foreground">{judul}</div>
                <div
                    className={`flex size-10 items-center justify-center rounded-xl ${warna}`}
                >
                    {ikon}
                </div>
            </div>
            <div className="mt-3 text-2xl font-bold tracking-tight">
                {nilai}
            </div>
            {info && (
                <div className="mt-1 text-xs text-muted-foreground">{info}</div>
            )}
        </Card>
    );
}

function Baris({
    k,
    v,
    tebal = false,
    minus = false,
}: {
    k: string;
    v: number;
    tebal?: boolean;
    minus?: boolean;
}) {
    return (
        <div
            className={`flex justify-between py-1.5 text-sm ${tebal ? 'border-t font-bold' : ''}`}
        >
            <span className={tebal ? '' : 'text-muted-foreground'}>{k}</span>
            <span className="font-medium">
                {minus && v > 0 ? '- ' : ''}
                {rupiah(v)}
            </span>
        </div>
    );
}

export default function LaporanPenjualan({
    filter,
    ringkasan: r,
    grafik,
    harian,
    terlaris,
    kategori,
}: Props) {
    const bersih = r.kotor - r.diskon;
    const margin = bersih > 0 ? Math.round((r.laba / bersih) * 100) : 0;
    const naik = (r.tren ?? 0) >= 0;
    const maxOmzet = Math.max(...terlaris.map((t) => t.omzet), 1);
    const maxKat = Math.max(...kategori.map((k) => k.omzet), 1);
    const exportUrl = `/admin/laporan/penjualan/export?dari=${filter.dari}&sampai=${filter.sampai}`;
    const aktif = harian.filter((h) => h.pesanan > 0);

    return (
        <>
            <Head title="Laporan Penjualan" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Laporan Penjualan
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Pesanan yang sudah dibayar, dihitung per tanggal
                        pembayaran.
                    </p>
                </div>
                <a
                    href={exportUrl}
                    className="inline-flex items-center gap-1.5 rounded-xl border bg-card px-4 py-2 text-sm font-medium hover:bg-muted"
                >
                    <Download className="size-4" /> Export Excel
                </a>
            </div>

            <FilterPeriode
                url="/admin/laporan/penjualan"
                dari={filter.dari}
                sampai={filter.sampai}
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Kartu
                    judul="Total penerimaan"
                    nilai={rupiah(r.total)}
                    ikon={<Wallet className="size-5" />}
                    warna="bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    info={
                        r.tren !== null ? (
                            <span
                                className={`inline-flex items-center gap-1 ${naik ? 'text-emerald-600' : 'text-red-600'}`}
                            >
                                {naik ? (
                                    <ArrowUpRight className="size-3.5" />
                                ) : (
                                    <ArrowDownRight className="size-3.5" />
                                )}
                                {Math.abs(r.tren)}% dibanding periode sebelumnya
                            </span>
                        ) : (
                            'Belum ada pembanding'
                        )
                    }
                />
                <Kartu
                    judul="Jumlah pesanan"
                    nilai={r.pesanan}
                    ikon={<ShoppingBag className="size-5" />}
                    warna="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                    info={`Rata-rata ${rupiah(r.rata)} / pesanan`}
                />
                <Kartu
                    judul="Penjualan bersih"
                    nilai={rupiah(bersih)}
                    ikon={<Receipt className="size-5" />}
                    warna="bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    info="Produk dikurangi diskon"
                />
                <Kartu
                    judul="Laba kotor"
                    nilai={rupiah(r.laba)}
                    ikon={<Percent className="size-5" />}
                    warna="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    info={`Margin ${margin}% dari penjualan bersih`}
                />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <Card className="p-5 lg:col-span-2">
                    <h2 className="font-semibold">Grafik penjualan harian</h2>
                    <p className="mb-4 text-xs text-muted-foreground">
                        Total pembayaran per hari
                    </p>
                    <GrafikPenjualan data={grafik} />
                </Card>

                <Card className="p-5">
                    <h2 className="mb-3 font-semibold">Rincian</h2>
                    <Baris k="Penjualan produk" v={r.kotor} />
                    <Baris k="Diskon" v={r.diskon} minus />
                    <Baris k="Ongkos kirim" v={r.ongkir} />
                    <Baris k="Biaya pembayaran" v={r.biaya} />
                    <Baris k="Total diterima" v={r.total} tebal />
                    <div className="mt-3" />
                    <Baris k="HPP (modal barang)" v={r.hpp} minus />
                    <Baris k="Laba kotor" v={r.laba} tebal />
                    <p className="mt-2 text-xs text-muted-foreground">
                        Laba kotor = penjualan produk − diskon − HPP (belum
                        termasuk biaya operasional).
                    </p>
                </Card>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <Card className="p-5">
                    <h2 className="font-semibold">Produk terlaris</h2>
                    <p className="mb-4 text-xs text-muted-foreground">
                        Berdasarkan omzet
                    </p>
                    {terlaris.length === 0 ? (
                        <div className="py-10 text-center text-sm text-muted-foreground">
                            Belum ada data
                        </div>
                    ) : (
                        <ol className="space-y-4">
                            {terlaris.map((t, i) => (
                                <li key={t.produk_id}>
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600/10 text-xs font-bold text-blue-700 dark:text-blue-300">
                                            {i + 1}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <div className="truncate text-sm font-medium">
                                                {t.nama}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {t.qty} terjual · laba{' '}
                                                {rupiah(t.laba)}
                                            </div>
                                        </div>
                                        <div className="text-sm font-semibold">
                                            {rupiah(t.omzet)}
                                        </div>
                                    </div>
                                    <div className="mt-1.5 ml-9 h-1.5 rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                                            style={{
                                                width: `${(t.omzet / maxOmzet) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ol>
                    )}
                </Card>

                <Card className="p-5">
                    <h2 className="font-semibold">Per kategori</h2>
                    <p className="mb-4 text-xs text-muted-foreground">
                        Berdasarkan omzet
                    </p>
                    {kategori.length === 0 ? (
                        <div className="py-10 text-center text-sm text-muted-foreground">
                            Belum ada data
                        </div>
                    ) : (
                        <ul className="space-y-4">
                            {kategori.map((k) => (
                                <li key={k.nama}>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium">
                                            {k.nama}
                                        </span>
                                        <span className="font-semibold">
                                            {rupiah(k.omzet)}
                                        </span>
                                    </div>
                                    <div className="mt-1.5 h-1.5 rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                                            style={{
                                                width: `${(k.omzet / maxKat) * 100}%`,
                                            }}
                                        />
                                    </div>
                                    <div className="mt-1 text-xs text-muted-foreground">
                                        {k.qty} unit terjual
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>

            <Card className="mt-6 overflow-hidden">
                <div className="p-5 pb-3 font-semibold">Rekap harian</div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
                            <tr>
                                <th className="px-5 py-2.5 font-medium">
                                    Tanggal
                                </th>
                                <th className="px-5 py-2.5 text-right font-medium">
                                    Pesanan
                                </th>
                                <th className="px-5 py-2.5 text-right font-medium">
                                    Penjualan
                                </th>
                                <th className="px-5 py-2.5 text-right font-medium">
                                    Diskon
                                </th>
                                <th className="px-5 py-2.5 text-right font-medium">
                                    Ongkir
                                </th>
                                <th className="px-5 py-2.5 text-right font-medium">
                                    Total
                                </th>
                                <th className="px-5 py-2.5 text-right font-medium">
                                    HPP
                                </th>
                                <th className="px-5 py-2.5 text-right font-medium">
                                    Laba
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {aktif.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-5 py-10 text-center text-muted-foreground"
                                    >
                                        Tidak ada penjualan pada periode ini
                                    </td>
                                </tr>
                            )}
                            {aktif.map((h) => (
                                <tr
                                    key={h.tanggal}
                                    className="border-t transition hover:bg-muted/40"
                                >
                                    <td className="px-5 py-3 font-medium whitespace-nowrap">
                                        {h.tanggal}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        {h.pesanan}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        {rupiah(h.kotor)}
                                    </td>
                                    <td className="px-5 py-3 text-right text-muted-foreground">
                                        {h.diskon > 0
                                            ? `- ${rupiah(h.diskon)}`
                                            : '-'}
                                    </td>
                                    <td className="px-5 py-3 text-right text-muted-foreground">
                                        {rupiah(h.ongkir)}
                                    </td>
                                    <td className="px-5 py-3 text-right font-semibold">
                                        {rupiah(h.total)}
                                    </td>
                                    <td className="px-5 py-3 text-right text-muted-foreground">
                                        {rupiah(h.hpp)}
                                    </td>
                                    <td className="px-5 py-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                                        {rupiah(h.laba)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        {aktif.length > 0 && (
                            <tfoot className="border-t bg-muted/40 font-bold">
                                <tr>
                                    <td className="px-5 py-3">Total</td>
                                    <td className="px-5 py-3 text-right">
                                        {r.pesanan}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        {rupiah(r.kotor)}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        {r.diskon > 0
                                            ? `- ${rupiah(r.diskon)}`
                                            : '-'}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        {rupiah(r.ongkir)}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        {rupiah(r.total)}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        {rupiah(r.hpp)}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        {rupiah(r.laba)}
                                    </td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>
            </Card>
        </>
    );
}

LaporanPenjualan.layout = (page: ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
