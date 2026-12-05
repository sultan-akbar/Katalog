import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, History } from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, ReactNode, useState } from 'react';
import {
    Card,
    JENIS_MUTASI,
    JenisBadge,
    Pagination,
    Paginator,
    inputCls,
} from '@/components/admin/ui';
import { StateKosong } from '@/components/admin/kontrol';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import AdminLayout from '@/layouts/admin-layout';

type Row = {
    id: number;
    waktu: string;
    produk: string;
    varian: string;
    jenis: string;
    perubahan: number;
    setelah: number;
    catatan: string | null;
    oleh: string;
};
type Filter = { jenis: string; varian: string; dari: string; sampai: string };

const Perubahan = ({ n }: { n: number }) => (
    <span
        className={`font-bold ${n >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}
    >
        {n > 0 ? `+${n}` : n}
    </span>
);

export default function Riwayat({
    mutasi,
    filter,
}: {
    mutasi: Paginator<Row>;
    filter: Filter;
}) {
    const [f, setF] = useState(filter);
    const terapkan = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/stok/riwayat',
            { ...f },
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Riwayat Stok" />

            <Muncul y={12}>
                <Link
                    href="/admin/stok"
                    className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground transition hover:text-foreground"
                >
                    <ArrowLeft className="size-4" /> Kembali ke stok
                </Link>
                <div className="mb-5 flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                        <History className="size-5" />
                    </span>
                    <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                        Riwayat Stok
                    </h1>
                </div>
            </Muncul>

            <form
                onSubmit={terapkan}
                className="mb-4 grid gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end"
            >
                <select
                    className={`${inputCls} lg:max-w-[180px]`}
                    value={f.jenis}
                    onChange={(e) => setF({ ...f, jenis: e.target.value })}
                >
                    <option value="">Semua jenis</option>
                    {Object.entries(JENIS_MUTASI).map(([k, [label]]) => (
                        <option key={k} value={k}>
                            {label}
                        </option>
                    ))}
                </select>
                <input
                    type="date"
                    aria-label="Dari tanggal"
                    className={`${inputCls} lg:max-w-[170px]`}
                    value={f.dari}
                    onChange={(e) => setF({ ...f, dari: e.target.value })}
                />
                <input
                    type="date"
                    aria-label="Sampai tanggal"
                    className={`${inputCls} lg:max-w-[170px]`}
                    value={f.sampai}
                    onChange={(e) => setF({ ...f, sampai: e.target.value })}
                />
                <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
                    <button className="flex-1 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 active:scale-95 lg:flex-none">
                        Terapkan
                    </button>
                    {f.varian && (
                        <button
                            type="button"
                            onClick={() => router.get('/admin/stok/riwayat')}
                            className="flex-1 rounded-xl border px-4 py-2 text-sm transition hover:bg-muted active:scale-95 lg:flex-none"
                        >
                            Hapus filter varian
                        </button>
                    )}
                </div>
            </form>

            {mutasi.data.length === 0 ? (
                <Card>
                    <StateKosong
                        ikon={History}
                        judul="Belum ada riwayat"
                        teks="Perubahan stok akan tercatat di sini."
                    />
                </Card>
            ) : (
                <>
                    {/* HP & tablet: kartu */}
                    <Daftar
                        className="grid gap-3 sm:grid-cols-2 lg:hidden"
                        jeda={0.04}
                    >
                        {mutasi.data.map((m) => (
                            <Butir key={m.id}>
                                <div className="rounded-2xl border bg-card p-4 shadow-sm">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="truncate font-semibold">
                                                {m.produk}
                                            </div>
                                            <div className="truncate text-xs text-muted-foreground">
                                                {m.varian}
                                            </div>
                                        </div>
                                        <JenisBadge jenis={m.jenis} />
                                    </div>
                                    <div className="mt-3 flex items-end justify-between">
                                        <div className="text-2xl">
                                            <Perubahan n={m.perubahan} />
                                        </div>
                                        <div className="text-right text-xs text-muted-foreground">
                                            Stok setelah
                                            <div className="text-sm font-semibold text-foreground">
                                                {m.setelah}
                                            </div>
                                        </div>
                                    </div>
                                    {m.catatan && (
                                        <div className="mt-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                                            {m.catatan}
                                        </div>
                                    )}
                                    <div className="mt-3 flex justify-between gap-2 border-t pt-2 text-xs text-muted-foreground">
                                        <span>{m.waktu}</span>
                                        <span className="truncate">
                                            {m.oleh}
                                        </span>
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
                                                Produk
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Jenis
                                            </th>
                                            <th className="px-5 py-3 text-right font-medium">
                                                Perubahan
                                            </th>
                                            <th className="px-5 py-3 text-right font-medium">
                                                Stok setelah
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Catatan
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Oleh
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {mutasi.data.map((m, i) => (
                                            <motion.tr
                                                key={m.id}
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
                                                    {m.waktu}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <div className="font-medium">
                                                        {m.produk}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {m.varian}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <JenisBadge
                                                        jenis={m.jenis}
                                                    />
                                                </td>
                                                <td className="px-5 py-3 text-right">
                                                    <Perubahan
                                                        n={m.perubahan}
                                                    />
                                                </td>
                                                <td className="px-5 py-3 text-right">
                                                    {m.setelah}
                                                </td>
                                                <td className="max-w-[220px] truncate px-5 py-3 text-muted-foreground">
                                                    {m.catatan ?? '-'}
                                                </td>
                                                <td className="px-5 py-3">
                                                    {m.oleh}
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
            <Pagination links={mutasi.links} />
        </>
    );
}

Riwayat.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
