import { Head, Link, router, useForm } from '@inertiajs/react';
import { History, Layers, Search, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, ReactNode, useState } from 'react';
import {
    Card,
    Field,
    Modal,
    Pagination,
    Paginator,
    inputCls,
    rupiah,
} from '@/components/admin/ui';
import { ChipTab, StateKosong } from '@/components/admin/kontrol';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import { useIzin } from '@/hooks/use-izin';
import AdminLayout from '@/layouts/admin-layout';

type Row = {
    id: number;
    produk: string;
    gambar: string | null;
    varian: string;
    sku: string;
    stok: number;
    ditahan: number;
    tersedia: number;
    minimum: number;
    harga_modal: string | null;
};

const JENIS = [
    { v: 'barang_masuk', t: 'Barang masuk', h: 'Jumlah barang yang diterima' },
    { v: 'retur', t: 'Retur dari pembeli', h: 'Jumlah barang yang kembali' },
    { v: 'rusak', t: 'Barang rusak / hilang', h: 'Jumlah yang dikurangi' },
    {
        v: 'penyesuaian',
        t: 'Penyesuaian (+/-)',
        h: 'Boleh negatif, contoh: -2',
    },
    { v: 'opname', t: 'Stok opname', h: 'Jumlah hasil hitung fisik saat ini' },
];

const FILTER = [
    { nilai: '', label: 'Semua stok' },
    { nilai: 'menipis', label: 'Menipis / habis' },
    { nilai: 'habis', label: 'Habis saja' },
];

function StokBadge({
    tersedia,
    minimum,
}: {
    tersedia: number;
    minimum: number;
}) {
    const [t, c] =
        tersedia <= 0
            ? ['Habis', 'bg-red-500/10 text-red-700 dark:text-red-400']
            : tersedia <= minimum
              ? [
                    'Menipis',
                    'bg-amber-500/10 text-amber-700 dark:text-amber-400',
                ]
              : [
                    'Aman',
                    'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
                ];
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${c}`}
        >
            {t}
        </span>
    );
}

function Foto({ src }: { src: string | null }) {
    return src ? (
        <img
            src={`/storage/${src}`}
            className="size-11 shrink-0 rounded-lg object-cover"
            alt=""
            loading="lazy"
        />
    ) : (
        <div className="size-11 shrink-0 rounded-lg bg-muted" />
    );
}

export default function Index({
    varian,
    filter,
}: {
    varian: Paginator<Row>;
    filter: { q: string; status: string };
}) {
    const { can } = useIzin();
    const [q, setQ] = useState(filter.q);
    const [status, setStatus] = useState(filter.status);
    const [target, setTarget] = useState<Row | null>(null);
    const f = useForm({
        jenis: 'barang_masuk',
        jumlah: '',
        harga_modal: '',
        catatan: '',
    });

    const cari = (e?: FormEvent, s = status) => {
        e?.preventDefault();
        router.get(
            '/admin/stok',
            { q, status: s },
            { preserveState: true, replace: true },
        );
    };

    const tutup = () => {
        setTarget(null);
        f.reset();
        f.clearErrors();
    };

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        if (!target) return;
        f.post(`/admin/stok/${target.id}`, {
            preserveScroll: true,
            onSuccess: tutup,
        });
    };

    const jenis = JENIS.find((j) => j.v === f.data.jenis) ?? JENIS[0];

    /* perkiraan stok setelah perubahan (hanya petunjuk; angka akhir dihitung server) */
    const n = Number(f.data.jumlah);
    const perkiraan =
        target && f.data.jumlah !== '' && !Number.isNaN(n)
            ? f.data.jenis === 'opname'
                ? n
                : f.data.jenis === 'rusak'
                  ? target.stok - Math.abs(n)
                  : target.stok + n
            : null;

    return (
        <>
            <Head title="Stok" />

            <Muncul y={12}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                            <Layers className="size-5" />
                        </span>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                Stok
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Semua perubahan stok tercatat di riwayat.
                            </p>
                        </div>
                    </div>
                    <Link
                        href="/admin/stok/riwayat"
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border bg-card px-4 py-2 text-sm font-medium transition hover:bg-muted active:scale-95 sm:w-auto"
                    >
                        <History className="size-4" /> Riwayat stok
                    </Link>
                </div>
            </Muncul>

            <div className="mb-4 space-y-3">
                <ChipTab
                    idPrefix="stok"
                    items={FILTER}
                    aktif={status}
                    onPilih={(s) => {
                        setStatus(s);
                        cari(undefined, s);
                    }}
                />
                <form onSubmit={cari} className="flex gap-2">
                    <div className="relative max-w-sm flex-1">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            className={`${inputCls} pl-9`}
                            placeholder="Cari produk / SKU / warna..."
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                        />
                    </div>
                    <button className="rounded-xl border bg-card px-4 py-2 text-sm transition hover:bg-muted active:scale-95">
                        Cari
                    </button>
                </form>
            </div>

            {varian.data.length === 0 ? (
                <Card>
                    <StateKosong
                        ikon={Layers}
                        judul="Tidak ada data"
                        teks="Coba ubah kata kunci atau filter stok."
                    />
                </Card>
            ) : (
                <>
                    {/* HP & tablet: kartu */}
                    <Daftar
                        className="grid gap-3 sm:grid-cols-2 lg:hidden"
                        jeda={0.05}
                    >
                        {varian.data.map((v) => (
                            <Butir key={v.id}>
                                <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                                    <div className="flex items-center gap-3 p-4">
                                        <Foto src={v.gambar} />
                                        <div className="min-w-0 flex-1">
                                            <div className="truncate font-semibold">
                                                {v.produk}
                                            </div>
                                            <div className="truncate text-xs text-muted-foreground">
                                                {v.varian} · {v.sku}
                                            </div>
                                        </div>
                                        <StokBadge
                                            tersedia={v.tersedia}
                                            minimum={v.minimum}
                                        />
                                    </div>
                                    <div className="grid grid-cols-3 divide-x border-t text-center">
                                        <div className="py-2.5">
                                            <div className="text-[11px] text-muted-foreground">
                                                Stok
                                            </div>
                                            <div className="font-semibold">
                                                {v.stok}
                                            </div>
                                        </div>
                                        <div className="py-2.5">
                                            <div className="text-[11px] text-muted-foreground">
                                                Ditahan
                                            </div>
                                            <div className="font-semibold text-muted-foreground">
                                                {v.ditahan}
                                            </div>
                                        </div>
                                        <div className="py-2.5">
                                            <div className="text-[11px] text-muted-foreground">
                                                Tersedia
                                            </div>
                                            <div className="font-bold">
                                                {v.tersedia}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 border-t bg-muted/20 p-2">
                                        <Link
                                            href={`/admin/stok/riwayat?varian=${v.id}`}
                                            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted active:scale-95"
                                        >
                                            <History className="size-3.5" />{' '}
                                            Riwayat
                                        </Link>
                                        {can('stok.ubah') && (
                                            <button
                                                onClick={() => setTarget(v)}
                                                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-500/10 active:scale-95"
                                            >
                                                <SlidersHorizontal className="size-3.5" />{' '}
                                                Atur stok
                                            </button>
                                        )}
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
                                                Produk
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                SKU
                                            </th>
                                            <th className="px-5 py-3 text-right font-medium">
                                                Stok
                                            </th>
                                            <th className="px-5 py-3 text-right font-medium">
                                                Ditahan
                                            </th>
                                            <th className="px-5 py-3 text-right font-medium">
                                                Tersedia
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Status
                                            </th>
                                            <th />
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {varian.data.map((v, i) => (
                                            <motion.tr
                                                key={v.id}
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
                                                    <div className="flex items-center gap-3">
                                                        <Foto src={v.gambar} />
                                                        <div>
                                                            <div className="font-medium">
                                                                {v.produk}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {v.varian}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3 text-muted-foreground">
                                                    {v.sku}
                                                </td>
                                                <td className="px-5 py-3 text-right font-medium">
                                                    {v.stok}
                                                </td>
                                                <td className="px-5 py-3 text-right text-muted-foreground">
                                                    {v.ditahan}
                                                </td>
                                                <td className="px-5 py-3 text-right font-bold">
                                                    {v.tersedia}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <StokBadge
                                                        tersedia={v.tersedia}
                                                        minimum={v.minimum}
                                                    />
                                                </td>
                                                <td className="space-x-3 px-5 py-3 text-right whitespace-nowrap">
                                                    <Link
                                                        href={`/admin/stok/riwayat?varian=${v.id}`}
                                                        className="text-muted-foreground hover:text-foreground"
                                                    >
                                                        Riwayat
                                                    </Link>
                                                    {can('stok.ubah') && (
                                                        <button
                                                            onClick={() =>
                                                                setTarget(v)
                                                            }
                                                            className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400"
                                                        >
                                                            <SlidersHorizontal className="size-3.5" />{' '}
                                                            Atur stok
                                                        </button>
                                                    )}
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
            <Pagination links={varian.links} />

            <Modal buka={target !== null} tutup={tutup} judul="Atur stok">
                {target && (
                    <form onSubmit={kirim} className="space-y-4">
                        <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3 text-sm">
                            <Foto src={target.gambar} />
                            <div className="min-w-0">
                                <div className="truncate font-medium">
                                    {target.produk} · {target.varian}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    Stok sekarang {target.stok} · ditahan{' '}
                                    {target.ditahan}
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="mb-1.5 text-sm font-medium">
                                Jenis perubahan
                            </div>
                            <div className="grid gap-2 sm:grid-cols-2">
                                {JENIS.map((j) => {
                                    const on = f.data.jenis === j.v;
                                    return (
                                        <button
                                            key={j.v}
                                            type="button"
                                            onClick={() =>
                                                f.setData('jenis', j.v)
                                            }
                                            aria-pressed={on}
                                            className={`relative rounded-xl border px-3 py-2 text-left text-sm transition-colors ${on ? 'border-blue-600 bg-blue-600/5' : 'hover:bg-muted'}`}
                                        >
                                            <span className="font-medium">
                                                {j.t}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <Field label={jenis.h} error={f.errors.jumlah}>
                            <input
                                type="number"
                                inputMode="numeric"
                                className={inputCls}
                                value={f.data.jumlah}
                                onChange={(e) =>
                                    f.setData('jumlah', e.target.value)
                                }
                                autoFocus
                            />
                        </Field>

                        {perkiraan !== null && (
                            <motion.div
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`rounded-lg px-3 py-2 text-xs ${perkiraan < 0 ? 'bg-red-500/10 text-red-700 dark:text-red-400' : 'bg-blue-500/10 text-blue-700 dark:text-blue-300'}`}
                            >
                                Perkiraan stok setelah perubahan:{' '}
                                <b>{perkiraan}</b>
                            </motion.div>
                        )}

                        {f.data.jenis === 'barang_masuk' && (
                            <Field
                                label="Harga modal per unit (opsional)"
                                error={f.errors.harga_modal}
                            >
                                <input
                                    type="number"
                                    min={0}
                                    inputMode="numeric"
                                    className={inputCls}
                                    value={f.data.harga_modal}
                                    onChange={(e) =>
                                        f.setData('harga_modal', e.target.value)
                                    }
                                />
                                {target.harga_modal && (
                                    <span className="mt-1 block text-xs text-muted-foreground">
                                        Saat ini {rupiah(target.harga_modal)}
                                    </span>
                                )}
                            </Field>
                        )}

                        <Field
                            label="Catatan (opsional)"
                            error={f.errors.catatan}
                        >
                            <input
                                className={inputCls}
                                placeholder="Mis. dari Supplier A, nota #123"
                                value={f.data.catatan}
                                onChange={(e) =>
                                    f.setData('catatan', e.target.value)
                                }
                            />
                        </Field>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={tutup}
                                className="rounded-xl border px-4 py-2 text-sm transition hover:bg-muted active:scale-95"
                            >
                                Batal
                            </button>
                            <button
                                disabled={f.processing}
                                className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700 active:scale-95 disabled:opacity-50"
                            >
                                {f.processing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </div>
                    </form>
                )}
            </Modal>
        </>
    );
}

Index.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
