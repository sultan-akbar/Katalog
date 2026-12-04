import { Head, router, useForm } from '@inertiajs/react';
import {
    Check,
    Copy,
    Pencil,
    Plus,
    Search,
    Ticket,
    Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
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
import { ChipTab, Saklar, StateKosong } from '@/components/admin/kontrol';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import AdminLayout from '@/layouts/admin-layout';

type Row = {
    id: number;
    kode: string;
    jenis: 'persen' | 'nominal' | 'gratis_ongkir';
    nilai: number;
    diskon_maksimal: number | null;
    belanja_minimal: number;
    kuota: number | null;
    terpakai: number;
    batas_per_pengguna: number;
    mulai: string;
    sampai: string;
    aktif: boolean;
    status: string;
};

const STATUS: Record<string, [string, string]> = {
    berlaku: [
        'Berlaku',
        'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    ],
    belum: ['Belum mulai', 'bg-sky-500/10 text-sky-700 dark:text-sky-400'],
    kedaluwarsa: [
        'Kedaluwarsa',
        'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400',
    ],
    habis: [
        'Kuota habis',
        'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    ],
    nonaktif: ['Nonaktif', 'bg-red-500/10 text-red-700 dark:text-red-400'],
};
const JENIS: Record<string, string> = {
    persen: 'Persen (%)',
    nominal: 'Potongan nominal (Rp)',
    gratis_ongkir: 'Gratis ongkir',
};
const FILTER = [
    { nilai: '', label: 'Semua' },
    { nilai: 'aktif', label: 'Aktif' },
    { nilai: 'nonaktif', label: 'Nonaktif' },
    { nilai: 'kedaluwarsa', label: 'Kedaluwarsa' },
];

const dua = (n: number) => String(n).padStart(2, '0');
const lokal = (d: Date) =>
    `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}T${dua(d.getHours())}:${dua(d.getMinutes())}`;
const fmt = (s: string) =>
    s
        ? new Date(s).toLocaleString('id-ID', {
              dateStyle: 'medium',
              timeStyle: 'short',
          })
        : '-';

const nilaiTeks = (v: Row) =>
    v.jenis === 'persen'
        ? `${v.nilai}%`
        : v.jenis === 'nominal'
          ? rupiah(v.nilai)
          : 'Gratis ongkir';

const kosong = () => ({
    id: null as number | null,
    kode: '',
    jenis: 'persen',
    nilai: '',
    diskon_maksimal: '',
    belanja_minimal: '',
    kuota: '',
    batas_per_pengguna: '1',
    berlaku_mulai: lokal(new Date()),
    berlaku_sampai: lokal(new Date(Date.now() + 30 * 86400000)),
    aktif: true,
});

function Lencana({ status }: { status: string }) {
    const [label, cls] = STATUS[status] ?? [status, 'bg-muted'];
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}
        >
            {label}
        </span>
    );
}

function Pemakaian({ v }: { v: Row }) {
    const persen = v.kuota ? Math.min(100, (v.terpakai / v.kuota) * 100) : 0;
    return (
        <div>
            <div className="text-sm">
                {v.terpakai}
                {v.kuota !== null ? ` / ${v.kuota}` : ' / ∞'}
            </div>
            {v.kuota !== null && (
                <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                    <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${persen}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                        className={`h-full rounded-full ${persen >= 100 ? 'bg-amber-500' : 'bg-gradient-to-r from-blue-500 to-indigo-500'}`}
                    />
                </div>
            )}
        </div>
    );
}

export default function Index({
    voucher,
    filter,
}: {
    voucher: Paginator<Row>;
    filter: { q: string; status: string };
}) {
    const [q, setQ] = useState(filter.q);
    const [status, setStatus] = useState(filter.status);
    const [buka, setBuka] = useState(false);
    const [salin, setSalin] = useState<string | null>(null);
    const f = useForm(kosong());

    const cari = (e?: FormEvent, s = status) => {
        e?.preventDefault();
        router.get(
            '/admin/voucher',
            Object.fromEntries(
                Object.entries({ q, status: s }).filter(([, v]) => v !== ''),
            ),
            { preserveState: true, replace: true },
        );
    };

    const baru = () => {
        f.setData(kosong());
        f.clearErrors();
        setBuka(true);
    };
    const ubah = (v: Row) => {
        f.setData({
            id: v.id,
            kode: v.kode,
            jenis: v.jenis,
            nilai: String(v.nilai),
            diskon_maksimal:
                v.diskon_maksimal !== null ? String(v.diskon_maksimal) : '',
            belanja_minimal: v.belanja_minimal ? String(v.belanja_minimal) : '',
            kuota: v.kuota !== null ? String(v.kuota) : '',
            batas_per_pengguna: String(v.batas_per_pengguna),
            berlaku_mulai: v.mulai,
            berlaku_sampai: v.sampai,
            aktif: v.aktif,
        });
        f.clearErrors();
        setBuka(true);
    };
    const tutup = () => {
        setBuka(false);
        f.clearErrors();
    };
    const hapus = (v: Row) =>
        confirm(`Hapus voucher ${v.kode}?`) &&
        router.delete(`/admin/voucher/${v.id}`, { preserveScroll: true });
    const salinKode = async (kode: string) => {
        try {
            await navigator.clipboard.writeText(kode);
            setSalin(kode);
            setTimeout(() => setSalin(null), 1500);
        } catch {
            /* clipboard tidak tersedia */
        }
    };

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        const opsi = { preserveScroll: true, onSuccess: tutup };
        if (f.data.id === null) f.post('/admin/voucher', opsi);
        else f.put(`/admin/voucher/${f.data.id}`, opsi);
    };

    const ongkir = f.data.jenis === 'gratis_ongkir';

    return (
        <>
            <Head title="Voucher" />

            <Muncul y={12}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                            <Ticket className="size-5" />
                        </span>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                Voucher
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Kode promo untuk pembeli saat checkout.
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={baru}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 active:scale-95 sm:w-auto"
                    >
                        <Plus className="size-4" /> Voucher baru
                    </button>
                </div>
            </Muncul>

            <div className="mb-4 space-y-3">
                <ChipTab
                    idPrefix="voucher"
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
                            placeholder="Cari kode..."
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                        />
                    </div>
                    <button className="rounded-xl border bg-card px-4 py-2 text-sm transition hover:bg-muted active:scale-95">
                        Cari
                    </button>
                </form>
            </div>

            {voucher.data.length === 0 ? (
                <Card>
                    <StateKosong
                        ikon={Ticket}
                        judul="Belum ada voucher"
                        teks="Buat kode promo pertama untuk menarik pembeli."
                    />
                </Card>
            ) : (
                <>
                    {/* HP & tablet: kartu tiket */}
                    <Daftar
                        className="grid gap-3 sm:grid-cols-2 lg:hidden"
                        jeda={0.06}
                    >
                        {voucher.data.map((v) => (
                            <Butir key={v.id}>
                                <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                                    <div className="flex items-start justify-between gap-3 p-4">
                                        <div className="min-w-0">
                                            <button
                                                onClick={() =>
                                                    salinKode(v.kode)
                                                }
                                                className="group flex items-center gap-2 font-mono text-base font-bold"
                                            >
                                                {v.kode}
                                                {salin === v.kode ? (
                                                    <Check className="size-4 text-emerald-600" />
                                                ) : (
                                                    <Copy className="size-3.5 text-muted-foreground group-hover:text-foreground" />
                                                )}
                                            </button>
                                            <div className="mt-1 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-2xl font-extrabold text-transparent">
                                                {nilaiTeks(v)}
                                            </div>
                                            {v.diskon_maksimal !== null && (
                                                <div className="text-xs text-muted-foreground">
                                                    maks.{' '}
                                                    {rupiah(v.diskon_maksimal)}
                                                </div>
                                            )}
                                        </div>
                                        <Lencana status={v.status} />
                                    </div>
                                    <div className="relative border-t border-dashed">
                                        <span
                                            aria-hidden
                                            className="absolute -top-2 -left-2 size-4 rounded-full bg-muted/30 ring-1 ring-border"
                                        />
                                        <span
                                            aria-hidden
                                            className="absolute -top-2 -right-2 size-4 rounded-full bg-muted/30 ring-1 ring-border"
                                        />
                                        <div className="grid grid-cols-2 gap-3 p-4 text-xs">
                                            <div>
                                                <div className="text-muted-foreground">
                                                    Min. belanja
                                                </div>
                                                <div className="mt-0.5 text-sm font-medium">
                                                    {v.belanja_minimal > 0
                                                        ? rupiah(
                                                              v.belanja_minimal,
                                                          )
                                                        : '-'}
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-muted-foreground">
                                                    Pemakaian
                                                </div>
                                                <div className="mt-0.5">
                                                    <Pemakaian v={v} />
                                                </div>
                                            </div>
                                            <div className="col-span-2 text-muted-foreground">
                                                {fmt(v.mulai)} → {fmt(v.sampai)}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 border-t bg-muted/20 p-2">
                                        <button
                                            onClick={() => ubah(v)}
                                            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-500/10 active:scale-95"
                                        >
                                            <Pencil className="size-3.5" /> Edit
                                        </button>
                                        <button
                                            onClick={() => hapus(v)}
                                            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium text-red-600 transition hover:bg-red-500/10 active:scale-95"
                                        >
                                            <Trash2 className="size-3.5" />{' '}
                                            Hapus
                                        </button>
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
                                                Kode
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Potongan
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Min. belanja
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Pemakaian
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Masa berlaku
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Status
                                            </th>
                                            <th />
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {voucher.data.map((v, i) => (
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
                                                    <button
                                                        onClick={() =>
                                                            salinKode(v.kode)
                                                        }
                                                        title="Salin kode"
                                                        className="group flex items-center gap-2 font-mono font-semibold"
                                                    >
                                                        {v.kode}
                                                        {salin === v.kode ? (
                                                            <Check className="size-3.5 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="size-3.5 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
                                                        )}
                                                    </button>
                                                </td>
                                                <td className="px-5 py-3">
                                                    {nilaiTeks(v)}
                                                    {v.diskon_maksimal !==
                                                        null && (
                                                        <div className="text-xs text-muted-foreground">
                                                            maks.{' '}
                                                            {rupiah(
                                                                v.diskon_maksimal,
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3">
                                                    {v.belanja_minimal > 0
                                                        ? rupiah(
                                                              v.belanja_minimal,
                                                          )
                                                        : '-'}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <Pemakaian v={v} />
                                                </td>
                                                <td className="px-5 py-3 text-xs whitespace-nowrap text-muted-foreground">
                                                    {fmt(v.mulai)}
                                                    <br />
                                                    {fmt(v.sampai)}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <Lencana
                                                        status={v.status}
                                                    />
                                                </td>
                                                <td className="px-5 py-3 whitespace-nowrap">
                                                    <div className="flex justify-end gap-1">
                                                        <button
                                                            onClick={() =>
                                                                ubah(v)
                                                            }
                                                            aria-label={`Edit ${v.kode}`}
                                                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-500/10 active:scale-90"
                                                        >
                                                            <Pencil className="size-4" />
                                                        </button>
                                                        <button
                                                            onClick={() =>
                                                                hapus(v)
                                                            }
                                                            aria-label={`Hapus ${v.kode}`}
                                                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-500/10 active:scale-90"
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </button>
                                                    </div>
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
            <Pagination links={voucher.links} />

            <Modal
                buka={buka}
                tutup={tutup}
                judul={f.data.id === null ? 'Voucher baru' : 'Edit voucher'}
                lebar="max-w-2xl"
            >
                <form onSubmit={kirim} className="grid gap-4 sm:grid-cols-2">
                    <Field label="Kode voucher" error={f.errors.kode}>
                        <input
                            className={`${inputCls} font-mono uppercase`}
                            value={f.data.kode}
                            onChange={(e) =>
                                f.setData('kode', e.target.value.toUpperCase())
                            }
                            placeholder="HEMAT10"
                        />
                    </Field>
                    <Field label="Jenis" error={f.errors.jenis}>
                        <select
                            className={inputCls}
                            value={f.data.jenis}
                            onChange={(e) => f.setData('jenis', e.target.value)}
                        >
                            {Object.entries(JENIS).map(([k, l]) => (
                                <option key={k} value={k}>
                                    {l}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <AnimatePresence initial={false}>
                        {!ongkir && (
                            <motion.div
                                key="nilai"
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                            >
                                <Field
                                    label={
                                        f.data.jenis === 'persen'
                                            ? 'Persen diskon (1-100)'
                                            : 'Nominal diskon (Rp)'
                                    }
                                    error={f.errors.nilai}
                                >
                                    <input
                                        type="number"
                                        min={0}
                                        inputMode="numeric"
                                        className={inputCls}
                                        value={f.data.nilai}
                                        onChange={(e) =>
                                            f.setData('nilai', e.target.value)
                                        }
                                    />
                                </Field>
                            </motion.div>
                        )}
                        {(f.data.jenis === 'persen' || ongkir) && (
                            <motion.div
                                key="maks"
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                            >
                                <Field
                                    label={
                                        ongkir
                                            ? 'Maks. potongan ongkir (Rp, opsional)'
                                            : 'Maks. potongan (Rp, opsional)'
                                    }
                                    error={f.errors.diskon_maksimal}
                                >
                                    <input
                                        type="number"
                                        min={0}
                                        inputMode="numeric"
                                        className={inputCls}
                                        value={f.data.diskon_maksimal}
                                        onChange={(e) =>
                                            f.setData(
                                                'diskon_maksimal',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </Field>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <Field
                        label="Minimal belanja (Rp)"
                        error={f.errors.belanja_minimal}
                    >
                        <input
                            type="number"
                            min={0}
                            inputMode="numeric"
                            className={inputCls}
                            value={f.data.belanja_minimal}
                            onChange={(e) =>
                                f.setData('belanja_minimal', e.target.value)
                            }
                        />
                    </Field>
                    <Field
                        label="Kuota total (kosong = tak terbatas)"
                        error={f.errors.kuota}
                    >
                        <input
                            type="number"
                            min={1}
                            inputMode="numeric"
                            className={inputCls}
                            value={f.data.kuota}
                            onChange={(e) => f.setData('kuota', e.target.value)}
                        />
                    </Field>
                    <Field
                        label="Batas pakai per pembeli"
                        error={f.errors.batas_per_pengguna}
                    >
                        <input
                            type="number"
                            min={1}
                            inputMode="numeric"
                            className={inputCls}
                            value={f.data.batas_per_pengguna}
                            onChange={(e) =>
                                f.setData('batas_per_pengguna', e.target.value)
                            }
                        />
                    </Field>
                    <Field label="Berlaku mulai" error={f.errors.berlaku_mulai}>
                        <input
                            type="datetime-local"
                            className={inputCls}
                            value={f.data.berlaku_mulai}
                            onChange={(e) =>
                                f.setData('berlaku_mulai', e.target.value)
                            }
                        />
                    </Field>
                    <Field
                        label="Berlaku sampai"
                        error={f.errors.berlaku_sampai}
                    >
                        <input
                            type="datetime-local"
                            className={inputCls}
                            value={f.data.berlaku_sampai}
                            onChange={(e) =>
                                f.setData('berlaku_sampai', e.target.value)
                            }
                        />
                    </Field>
                    <div className="sm:col-span-2">
                        <Saklar
                            label="Voucher aktif"
                            hint="Nonaktifkan untuk menghentikan pemakaian"
                            nilai={f.data.aktif}
                            onChange={(v) => f.setData('aktif', v)}
                        />
                    </div>
                    <div className="flex justify-end gap-2 sm:col-span-2">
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
            </Modal>
        </>
    );
}

Index.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
