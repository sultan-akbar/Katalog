import { Head, Link, router } from '@inertiajs/react';
import { ChevronRight, Search, ShoppingCart } from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, ReactNode, useState } from 'react';
import {
    Card,
    Pagination,
    Paginator,
    StatusBadge,
    inputCls,
    rupiah,
} from '@/components/admin/ui';
import { ChipTab, StateKosong } from '@/components/admin/kontrol';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import AdminLayout from '@/layouts/admin-layout';

type Row = {
    id: number;
    nomor_pesanan: string;
    nama_penerima: string;
    tanggal: string;
    metode_kirim: string;
    status: string;
    status_kirim: string;
    nomor_resi: string | null;
    kurir_nama: string | null;
    total_bayar: string;
};
type Filter = { q: string; status: string; dari: string; sampai: string };
type Props = {
    pesanan: Paginator<Row>;
    filter: Filter;
    mode: 'pesanan' | 'pengiriman';
    judul: string;
    tabs: { nilai: string; label: string }[];
    jumlah: Record<string, number>;
};

const METODE: Record<string, string> = {
    ekspedisi: 'Ekspedisi',
    kurir_toko: 'Kurir toko',
    ambil_di_toko: 'Ambil di toko',
};

const bersih = (o: Record<string, string>) =>
    Object.fromEntries(Object.entries(o).filter(([, v]) => v !== ''));

export default function Index({
    pesanan,
    filter,
    mode,
    judul,
    tabs,
    jumlah,
}: Props) {
    const base = mode === 'pengiriman' ? '/admin/pengiriman' : '/admin/pesanan';
    const [f, setF] = useState<Filter>(filter);

    const kirimFilter = (nilai: Filter) =>
        router.get(base, bersih(nilai), { preserveState: true, replace: true });
    const terapkan = (e: FormEvent) => {
        e.preventDefault();
        kirimFilter(f);
    };
    const pilihTab = (status: string) => {
        const n = { ...f, status };
        setF(n);
        kirimFilter(n);
    };

    const chip = tabs.map((t) => ({
        nilai: t.nilai,
        label: t.label,
        jumlah:
            t.nilai === ''
                ? mode === 'pesanan'
                    ? jumlah.semua
                    : null
                : jumlah[t.nilai],
    }));

    return (
        <>
            <Head title={judul} />

            <Muncul y={12}>
                <div className="mb-5 flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                        <ShoppingCart className="size-5" />
                    </span>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                            {judul}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {mode === 'pengiriman'
                                ? 'Pesanan yang perlu dan sedang dikirim.'
                                : 'Semua pesanan pelanggan.'}
                        </p>
                    </div>
                </div>
            </Muncul>

            <div className="mb-4 space-y-3">
                <ChipTab
                    idPrefix={`pesanan-${mode}`}
                    items={chip}
                    aktif={f.status}
                    onPilih={pilihTab}
                />

                <form
                    onSubmit={terapkan}
                    className="grid gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end"
                >
                    <div className="relative sm:col-span-2 lg:w-80">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            className={`${inputCls} pl-9`}
                            placeholder="Cari no. pesanan / penerima / resi..."
                            value={f.q}
                            onChange={(e) => setF({ ...f, q: e.target.value })}
                        />
                    </div>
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
                    <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 active:scale-95 sm:col-span-2 lg:col-span-1">
                        Terapkan
                    </button>
                </form>
            </div>

            {pesanan.data.length === 0 ? (
                <Card>
                    <StateKosong
                        ikon={ShoppingCart}
                        judul="Tidak ada pesanan"
                        teks="Coba ubah filter atau kata kunci pencarian."
                    />
                </Card>
            ) : (
                <>
                    {/* HP & tablet: kartu */}
                    <Daftar
                        className="grid gap-3 sm:grid-cols-2 lg:hidden"
                        jeda={0.05}
                    >
                        {pesanan.data.map((p) => (
                            <Butir key={p.id}>
                                <Link
                                    href={`/admin/pesanan/${p.id}`}
                                    className="group block rounded-2xl border bg-card p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99]"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="truncate font-semibold">
                                                {p.nomor_pesanan}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {p.tanggal}
                                            </div>
                                        </div>
                                        <StatusBadge status={p.status} />
                                    </div>
                                    <div className="mt-3 text-sm">
                                        {p.nama_penerima}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {METODE[p.metode_kirim] ??
                                            p.metode_kirim}{' '}
                                        · {p.nomor_resi ?? p.kurir_nama ?? '-'}
                                    </div>
                                    <div className="mt-3 flex items-center justify-between border-t border-dashed pt-3">
                                        <span className="font-bold">
                                            {rupiah(p.total_bayar)}
                                        </span>
                                        <span className="flex items-center text-sm text-blue-600 dark:text-blue-400">
                                            Detail{' '}
                                            <ChevronRight className="size-4 transition-transform group-hover:translate-x-1" />
                                        </span>
                                    </div>
                                </Link>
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
                                                No. Pesanan
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Penerima
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Pengiriman
                                            </th>
                                            <th className="px-5 py-3 text-right font-medium">
                                                Total
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Status
                                            </th>
                                            <th />
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pesanan.data.map((p, i) => (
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
                                                <td className="px-5 py-3">
                                                    <div className="font-medium">
                                                        {p.nomor_pesanan}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {p.tanggal}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3">
                                                    {p.nama_penerima}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <div>
                                                        {METODE[
                                                            p.metode_kirim
                                                        ] ?? p.metode_kirim}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {p.nomor_resi ??
                                                            p.kurir_nama ??
                                                            '-'}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3 text-right font-medium">
                                                    {rupiah(p.total_bayar)}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <StatusBadge
                                                        status={p.status}
                                                    />
                                                </td>
                                                <td className="px-5 py-3 text-right">
                                                    <Link
                                                        href={`/admin/pesanan/${p.id}`}
                                                        className="text-blue-600 dark:text-blue-400"
                                                    >
                                                        Detail
                                                    </Link>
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
            <Pagination links={pesanan.links} />
        </>
    );
}

Index.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
