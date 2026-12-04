import { Head, Link, router } from '@inertiajs/react';
import { ChevronRight, ReceiptText, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, ReactNode, useState } from 'react';
import {
    Card,
    Pagination,
    Paginator,
    inputCls,
    rupiah,
} from '@/components/admin/ui';
import { ChipTab, StateKosong } from '@/components/admin/kontrol';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import AdminLayout from '@/layouts/admin-layout';

type Row = {
    id: number;
    nomor: string;
    pesanan: string;
    pembeli: string;
    alasan: string;
    nominal: number;
    status: string;
    tanggal: string;
};
type Props = {
    daftar: Paginator<Row>;
    filter: { status: string; q: string };
    jumlah: Record<string, number>;
};

export const STATUS_REFUND: Record<string, [string, string]> = {
    diajukan: [
        'Perlu ditinjau',
        'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    ],
    disetujui: ['Disetujui', 'bg-blue-500/10 text-blue-700 dark:text-blue-400'],
    ditolak: ['Ditolak', 'bg-red-500/10 text-red-700 dark:text-red-400'],
    selesai: [
        'Selesai',
        'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    ],
};

const TAB: [string, string][] = [
    ['', 'Semua'],
    ['diajukan', 'Perlu ditinjau'],
    ['disetujui', 'Disetujui'],
    ['selesai', 'Selesai'],
    ['ditolak', 'Ditolak'],
];

function Lencana({ status }: { status: string }) {
    const [l, c] = STATUS_REFUND[status] ?? [status, 'bg-muted'];
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${c}`}
        >
            {l}
        </span>
    );
}

export default function Index({ daftar, filter, jumlah }: Props) {
    const [q, setQ] = useState(filter.q);
    const pergi = (status: string, kata: string) =>
        router.get(
            '/admin/refund',
            Object.fromEntries(
                Object.entries({ status, q: kata }).filter(([, v]) => v !== ''),
            ),
            { preserveState: true, replace: true },
        );

    const chip = TAB.map(([nilai, label]) => ({
        nilai,
        label,
        jumlah: nilai ? jumlah[nilai] : null,
    }));

    return (
        <>
            <Head title="Refund" />

            <Muncul y={12}>
                <div className="mb-5 flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                        <ReceiptText className="size-5" />
                    </span>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                            Klaim Refund
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Verifikasi klaim pembeli beserta bukti video dan
                            foto.
                        </p>
                    </div>
                </div>
            </Muncul>

            <div className="mb-4 space-y-3">
                <ChipTab
                    idPrefix="refund"
                    items={chip}
                    aktif={filter.status}
                    onPilih={(s) => pergi(s, q)}
                />
                <form
                    onSubmit={(e: FormEvent) => {
                        e.preventDefault();
                        pergi(filter.status, q);
                    }}
                    className="flex gap-2"
                >
                    <div className="relative max-w-sm flex-1">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            className={`${inputCls} pl-9`}
                            placeholder="Cari no. klaim / pesanan..."
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                        />
                    </div>
                    <button className="rounded-xl border bg-card px-4 py-2 text-sm transition hover:bg-muted active:scale-95">
                        Cari
                    </button>
                </form>
            </div>

            {daftar.data.length === 0 ? (
                <Card>
                    <StateKosong
                        ikon={ReceiptText}
                        judul="Belum ada klaim"
                        teks="Klaim refund dari pembeli akan muncul di sini."
                    />
                </Card>
            ) : (
                <>
                    {/* HP & tablet: kartu */}
                    <Daftar
                        className="grid gap-3 sm:grid-cols-2 lg:hidden"
                        jeda={0.05}
                    >
                        {daftar.data.map((r) => (
                            <Butir key={r.id}>
                                <Link
                                    href={`/admin/refund/${r.id}`}
                                    className="group block rounded-2xl border bg-card p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99]"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="truncate font-semibold">
                                                {r.nomor}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {r.pesanan} · {r.tanggal}
                                            </div>
                                        </div>
                                        <Lencana status={r.status} />
                                    </div>
                                    <div className="mt-3 text-sm">
                                        {r.pembeli}
                                    </div>
                                    <div className="line-clamp-2 text-xs text-muted-foreground">
                                        {r.alasan}
                                    </div>
                                    <div className="mt-3 flex items-center justify-between border-t border-dashed pt-3">
                                        <span className="font-bold">
                                            {rupiah(r.nominal)}
                                        </span>
                                        <span className="flex items-center text-sm text-blue-600 dark:text-blue-400">
                                            Tinjau{' '}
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
                                                Klaim
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Pembeli
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Alasan
                                            </th>
                                            <th className="px-5 py-3 text-right font-medium">
                                                Nominal
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Status
                                            </th>
                                            <th />
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {daftar.data.map((r, i) => (
                                            <motion.tr
                                                key={r.id}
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
                                                        {r.nomor}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {r.pesanan} ·{' '}
                                                        {r.tanggal}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3">
                                                    {r.pembeli}
                                                </td>
                                                <td className="max-w-[220px] truncate px-5 py-3 text-muted-foreground">
                                                    {r.alasan}
                                                </td>
                                                <td className="px-5 py-3 text-right font-medium">
                                                    {rupiah(r.nominal)}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <Lencana
                                                        status={r.status}
                                                    />
                                                </td>
                                                <td className="px-5 py-3 text-right">
                                                    <Link
                                                        href={`/admin/refund/${r.id}`}
                                                        className="text-blue-600 dark:text-blue-400"
                                                    >
                                                        Tinjau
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
            <Pagination links={daftar.links} />
        </>
    );
}

Index.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
