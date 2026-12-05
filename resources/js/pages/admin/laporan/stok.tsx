import { Head, router } from '@inertiajs/react';
import { AlertTriangle, Boxes, Download, PackageX, Wallet } from 'lucide-react';
import { FormEvent, ReactNode, useState } from 'react';
import {
    Card,
    JENIS_MUTASI,
    Pagination,
    Paginator,
    inputCls,
    rupiah,
} from '@/components/admin/ui';
import AdminLayout from '@/layouts/admin-layout';

type Baris = {
    id: number;
    produk: string;
    varian: string;
    sku: string;
    awal: number;
    masuk: number;
    keluar: number;
    akhir: number;
    sekarang: number;
    harga_modal: number;
    nilai: number;
};
type Props = {
    filter: { dari: string; sampai: string; q: string };
    ringkasan: {
        varian: number;
        unit: number;
        nilai: number;
        habis: number;
        menipis: number;
    };
    perJenis: { jenis: string; kali: number; total: number }[];
    baris: Paginator<Baris>;
};

function Kartu({
    judul,
    nilai,
    ikon,
    warna,
}: {
    judul: string;
    nilai: ReactNode;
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
        </Card>
    );
}

export default function LaporanStok({
    filter,
    ringkasan,
    perJenis,
    baris,
}: Props) {
    const [f, setF] = useState(filter);
    const terapkan = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/laporan/stok',
            { ...f },
            { preserveState: true, replace: true },
        );
    };
    const exportUrl = `/admin/laporan/stok/export?${new URLSearchParams({ ...f }).toString()}`;

    return (
        <>
            <Head title="Laporan Stok" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Laporan Stok
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Pergerakan stok per varian pada periode terpilih.
                    </p>
                </div>
                <a
                    href={exportUrl}
                    className="inline-flex items-center gap-1.5 rounded-xl border bg-card px-4 py-2 text-sm font-medium hover:bg-muted"
                >
                    <Download className="size-4" /> Export Excel
                </a>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Kartu
                    judul="Nilai stok (HPP)"
                    nilai={rupiah(ringkasan.nilai)}
                    ikon={<Wallet className="size-5" />}
                    warna="bg-blue-500/10 text-blue-600 dark:text-blue-400"
                />
                <Kartu
                    judul="Total unit"
                    nilai={Number(ringkasan.unit).toLocaleString('id-ID')}
                    ikon={<Boxes className="size-5" />}
                    warna="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                />
                <Kartu
                    judul="Stok menipis"
                    nilai={ringkasan.menipis}
                    ikon={<AlertTriangle className="size-5" />}
                    warna="bg-amber-500/10 text-amber-600 dark:text-amber-400"
                />
                <Kartu
                    judul="Stok habis"
                    nilai={ringkasan.habis}
                    ikon={<PackageX className="size-5" />}
                    warna="bg-red-500/10 text-red-600 dark:text-red-400"
                />
            </div>

            <form
                onSubmit={terapkan}
                className="mt-6 mb-4 flex flex-wrap items-end gap-2"
            >
                <div>
                    <div className="mb-1 text-xs text-muted-foreground">
                        Dari
                    </div>
                    <input
                        type="date"
                        className={`${inputCls} max-w-[170px]`}
                        value={f.dari}
                        onChange={(e) => setF({ ...f, dari: e.target.value })}
                    />
                </div>
                <div>
                    <div className="mb-1 text-xs text-muted-foreground">
                        Sampai
                    </div>
                    <input
                        type="date"
                        className={`${inputCls} max-w-[170px]`}
                        value={f.sampai}
                        onChange={(e) => setF({ ...f, sampai: e.target.value })}
                    />
                </div>
                <input
                    className={`${inputCls} max-w-xs`}
                    placeholder="Cari produk / SKU..."
                    value={f.q}
                    onChange={(e) => setF({ ...f, q: e.target.value })}
                />
                <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white">
                    Terapkan
                </button>
            </form>

            {perJenis.length > 0 && (
                <div className="mb-4 flex flex-wrap gap-2">
                    {perJenis.map((j) => {
                        const [label, cls] = JENIS_MUTASI[j.jenis] ?? [
                            j.jenis,
                            'bg-muted',
                        ];
                        return (
                            <span
                                key={j.jenis}
                                className={`rounded-full px-3 py-1 text-xs font-medium ${cls}`}
                            >
                                {label}: {Number(j.total) > 0 ? '+' : ''}
                                {j.total} ({j.kali}x)
                            </span>
                        );
                    })}
                </div>
            )}

            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
                            <tr>
                                <th className="px-5 py-3 font-medium">
                                    Produk
                                </th>
                                <th className="px-5 py-3 text-right font-medium">
                                    Awal
                                </th>
                                <th className="px-5 py-3 text-right font-medium">
                                    Masuk
                                </th>
                                <th className="px-5 py-3 text-right font-medium">
                                    Keluar
                                </th>
                                <th className="px-5 py-3 text-right font-medium">
                                    Akhir
                                </th>
                                <th className="px-5 py-3 text-right font-medium">
                                    Stok sekarang
                                </th>
                                <th className="px-5 py-3 text-right font-medium">
                                    Nilai stok
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {baris.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-5 py-10 text-center text-muted-foreground"
                                    >
                                        Tidak ada data
                                    </td>
                                </tr>
                            )}
                            {baris.data.map((b) => (
                                <tr
                                    key={b.id}
                                    className="border-t transition hover:bg-muted/40"
                                >
                                    <td className="px-5 py-3">
                                        <div className="font-medium">
                                            {b.produk}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {b.varian} · {b.sku}
                                        </div>
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        {b.awal}
                                    </td>
                                    <td className="px-5 py-3 text-right font-medium text-emerald-600 dark:text-emerald-400">
                                        {b.masuk > 0 ? `+${b.masuk}` : 0}
                                    </td>
                                    <td className="px-5 py-3 text-right font-medium text-red-600 dark:text-red-400">
                                        {b.keluar > 0 ? `-${b.keluar}` : 0}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        {b.akhir}
                                    </td>
                                    <td className="px-5 py-3 text-right font-bold">
                                        {b.sekarang}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        {rupiah(b.nilai)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
            <Pagination links={baris.links} />
        </>
    );
}

LaporanStok.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
