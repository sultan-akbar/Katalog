import { Head, router, useForm } from '@inertiajs/react';
import { FolderTree, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, ReactNode, useMemo, useRef, useState } from 'react';
import { Field, inputCls } from '@/components/admin/ui';
import { Muncul } from '@/components/toko/gerak';
import { useGulir } from '@/components/toko/smooth-scroll';
import AdminLayout from '@/layouts/admin-layout';

type Kat = {
    id: number;
    nama: string;
    slug: string;
    induk_id: number | null;
    induk: { nama: string } | null;
    urutan: number;
    aktif: boolean;
    produk_count: number;
};

const EASE = [0.22, 1, 0.36, 1] as const;

function Status({ aktif }: { aktif: boolean }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                aktif
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'bg-muted text-muted-foreground'
            }`}
        >
            <span
                className={`size-1.5 rounded-full ${aktif ? 'bg-emerald-500' : 'bg-muted-foreground/50'}`}
            />
            {aktif ? 'Aktif' : 'Nonaktif'}
        </span>
    );
}

function Saklar({
    nilai,
    onChange,
}: {
    nilai: boolean;
    onChange: (v: boolean) => void;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={nilai}
            onClick={() => onChange(!nilai)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${nilai ? 'bg-blue-600' : 'bg-muted-foreground/30'}`}
        >
            <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                className={`absolute top-0.5 size-5 rounded-full bg-white shadow ${nilai ? 'right-0.5' : 'left-0.5'}`}
            />
        </button>
    );
}

export default function Index({ kategori }: { kategori: Kat[] }) {
    const f = useForm<{
        id: number | null;
        nama: string;
        induk_id: string;
        urutan: number;
        aktif: boolean;
    }>({
        id: null,
        nama: '',
        induk_id: '',
        urutan: 0,
        aktif: true,
    });
    const formRef = useRef<HTMLFormElement>(null);
    const gulir = useGulir();
    const [cari, setCari] = useState('');

    const tampil = useMemo(() => {
        const q = cari.trim().toLowerCase();
        return q
            ? kategori.filter((k) => k.nama.toLowerCase().includes(q))
            : kategori;
    }, [kategori, cari]);

    const mengedit = f.data.id !== null;

    const edit = (k: Kat) => {
        f.clearErrors();
        f.setData({
            id: k.id,
            nama: k.nama,
            induk_id: k.induk_id ? String(k.induk_id) : '',
            urutan: k.urutan,
            aktif: k.aktif,
        });
        if (formRef.current) gulir(formRef.current, -90);
    };
    const batal = () => {
        f.reset();
        f.clearErrors();
    };
    const hapus = (k: Kat) =>
        confirm(`Hapus kategori "${k.nama}"?`) &&
        router.delete(`/admin/kategori/${k.id}`, { preserveScroll: true });

    const simpan = (e: FormEvent) => {
        e.preventDefault();
        const opt = { preserveScroll: true, onSuccess: batal };
        if (f.data.id) f.put(`/admin/kategori/${f.data.id}`, opt);
        else f.post('/admin/kategori', opt);
    };

    return (
        <>
            <Head title="Kategori" />

            <Muncul y={12}>
                <div className="mb-5 flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                        <FolderTree className="size-5" />
                    </span>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                            Kategori
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {kategori.length} kategori produk
                        </p>
                    </div>
                </div>
            </Muncul>

            {/* Form tambah / edit */}
            <Muncul delay={0.05}>
                <form
                    ref={formRef}
                    onSubmit={simpan}
                    className={`mb-6 overflow-hidden rounded-2xl border bg-card shadow-sm transition-colors duration-300 ${mengedit ? 'border-blue-500/60 ring-2 ring-blue-500/15' : ''}`}
                >
                    <div className="flex items-center justify-between gap-2 border-b bg-muted/30 px-4 py-3">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                            {mengedit ? (
                                <Pencil className="size-4 text-blue-600" />
                            ) : (
                                <Plus className="size-4 text-blue-600" />
                            )}
                            {mengedit ? 'Edit kategori' : 'Tambah kategori'}
                        </div>
                        <AnimatePresence>
                            {mengedit && (
                                <motion.button
                                    type="button"
                                    onClick={batal}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs font-medium hover:bg-muted/70"
                                >
                                    <X className="size-3" /> Batal edit
                                </motion.button>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
                        <Field label="Nama" error={f.errors.nama}>
                            <input
                                className={inputCls}
                                value={f.data.nama}
                                onChange={(e) =>
                                    f.setData('nama', e.target.value)
                                }
                                placeholder="Contoh: Cat Tembok"
                            />
                        </Field>
                        <Field
                            label="Induk (opsional)"
                            error={f.errors.induk_id}
                        >
                            <select
                                className={inputCls}
                                value={f.data.induk_id}
                                onChange={(e) =>
                                    f.setData('induk_id', e.target.value)
                                }
                            >
                                <option value="">- Tanpa induk -</option>
                                {kategori
                                    .filter((k) => k.id !== f.data.id)
                                    .map((k) => (
                                        <option key={k.id} value={k.id}>
                                            {k.nama}
                                        </option>
                                    ))}
                            </select>
                        </Field>
                        <Field label="Urutan" error={f.errors.urutan}>
                            <input
                                type="number"
                                min={0}
                                className={inputCls}
                                value={f.data.urutan}
                                onChange={(e) =>
                                    f.setData('urutan', Number(e.target.value))
                                }
                            />
                        </Field>
                        <div className="flex items-end justify-between gap-3 rounded-xl border bg-background px-3 py-2 sm:col-span-2 lg:col-span-1">
                            <div>
                                <div className="text-sm font-medium">Aktif</div>
                                <div className="text-xs text-muted-foreground">
                                    Tampil di toko
                                </div>
                            </div>
                            <Saklar
                                nilai={f.data.aktif}
                                onChange={(v) => f.setData('aktif', v)}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 border-t bg-muted/20 px-4 py-3">
                        <button
                            disabled={f.processing}
                            className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 active:scale-95 disabled:opacity-50"
                        >
                            {f.processing
                                ? 'Menyimpan...'
                                : mengedit
                                  ? 'Simpan perubahan'
                                  : 'Tambah kategori'}
                        </button>
                    </div>
                </form>
            </Muncul>

            {/* Pencarian */}
            <div className="relative mb-3 max-w-sm">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                    value={cari}
                    onChange={(e) => setCari(e.target.value)}
                    placeholder="Cari kategori..."
                    className={`${inputCls} pl-9`}
                />
            </div>

            {/* Daftar */}
            <Muncul delay={0.05}>
                <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                    {/* HP: kartu */}
                    <ul className="divide-y md:hidden">
                        <AnimatePresence initial={false}>
                            {tampil.map((k) => (
                                <motion.li
                                    key={k.id}
                                    layout="position"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -30, height: 0 }}
                                    transition={{ duration: 0.28, ease: EASE }}
                                    className={`overflow-hidden p-4 ${f.data.id === k.id ? 'bg-blue-500/5' : ''}`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="truncate font-semibold">
                                                {k.nama}
                                            </div>
                                            <div className="mt-0.5 text-xs text-muted-foreground">
                                                {k.induk
                                                    ? `Induk: ${k.induk.nama} · `
                                                    : ''}
                                                {k.produk_count} produk
                                            </div>
                                        </div>
                                        <Status aktif={k.aktif} />
                                    </div>
                                    <div className="mt-3 flex gap-2">
                                        <button
                                            onClick={() => edit(k)}
                                            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-medium text-blue-600 active:scale-95"
                                        >
                                            <Pencil className="size-3.5" /> Edit
                                        </button>
                                        <button
                                            onClick={() => hapus(k)}
                                            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-medium text-red-600 active:scale-95"
                                        >
                                            <Trash2 className="size-3.5" />{' '}
                                            Hapus
                                        </button>
                                    </div>
                                </motion.li>
                            ))}
                        </AnimatePresence>
                    </ul>

                    {/* Tablet & desktop: tabel */}
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Nama
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Induk
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Produk
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody>
                                <AnimatePresence initial={false}>
                                    {tampil.map((k, i) => (
                                        <motion.tr
                                            key={k.id}
                                            initial={{ opacity: 0, x: -12 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0 }}
                                            transition={{
                                                duration: 0.3,
                                                delay: Math.min(i, 8) * 0.03,
                                            }}
                                            className={`border-t transition-colors hover:bg-muted/40 ${f.data.id === k.id ? 'bg-blue-500/5' : ''}`}
                                        >
                                            <td className="px-4 py-3 font-medium">
                                                {k.nama}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {k.induk?.nama ?? '-'}
                                            </td>
                                            <td className="px-4 py-3">
                                                {k.produk_count}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Status aktif={k.aktif} />
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-1">
                                                    <button
                                                        onClick={() => edit(k)}
                                                        aria-label={`Edit ${k.nama}`}
                                                        className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-500/10 active:scale-90"
                                                    >
                                                        <Pencil className="size-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => hapus(k)}
                                                        aria-label={`Hapus ${k.nama}`}
                                                        className="rounded-lg p-2 text-red-600 transition hover:bg-red-500/10 active:scale-90"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>

                    {tampil.length === 0 && (
                        <div className="px-4 py-12 text-center text-sm text-muted-foreground">
                            {kategori.length === 0
                                ? 'Belum ada kategori'
                                : 'Tidak ada kategori yang cocok'}
                        </div>
                    )}
                </div>
            </Muncul>
        </>
    );
}

Index.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
