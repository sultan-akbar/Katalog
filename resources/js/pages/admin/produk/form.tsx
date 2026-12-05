import { Head, Link, useForm } from '@inertiajs/react';
import { ChevronDown, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
    DragEvent,
    FormEvent,
    ReactNode,
    useEffect,
    useRef,
    useState,
} from 'react';
import { Field, inputCls } from '@/components/admin/ui';
import { Muncul } from '@/components/toko/gerak';
import { useGulir } from '@/components/toko/smooth-scroll';
import AdminLayout from '@/layouts/admin-layout';
import { ScrollTrigger, useGSAP } from '@/lib/gerak';

type Varian = {
    id: number | null;
    sku: string;
    nama_warna: string;
    kode_warna: string;
    warna_hex: string;
    label_ukuran: string;
    harga: string;
    harga_coret: string;
    harga_modal: string;
    berat_gram: string;
    stok: string;
    stok_minimum: string;
    aktif: boolean;
};

const MAKS_GAMBAR = 5;
const EASE = [0.22, 1, 0.36, 1] as const;

const SEKSI = [
    { id: 's-info', t: 'Info utama' },
    { id: 's-spek', t: 'Spesifikasi' },
    { id: 's-gambar', t: 'Gambar' },
    { id: 's-varian', t: 'Varian' },
];

const varianBaru = (): Varian => ({
    id: null,
    sku: '',
    nama_warna: '',
    kode_warna: '',
    warna_hex: '',
    label_ukuran: '',
    harga: '',
    harga_coret: '',
    harga_modal: '',
    berat_gram: '',
    stok: '0',
    stok_minimum: '5',
    aktif: true,
});

const dariServer = (v: Record<string, any>): Varian => ({
    id: v.id,
    sku: v.sku,
    nama_warna: v.nama_warna ?? '',
    kode_warna: v.kode_warna ?? '',
    warna_hex: v.warna_hex ?? '',
    label_ukuran: v.label_ukuran ?? '',
    harga: String(v.harga ?? ''),
    harga_coret: v.harga_coret ? String(v.harga_coret) : '',
    harga_modal: v.harga_modal ? String(v.harga_modal) : '',
    berat_gram: String(v.berat_gram ?? ''),
    stok: String(v.stok ?? 0),
    stok_minimum: String(v.stok_minimum ?? 5),
    aktif: !!v.aktif,
});

const rp = (s: string) =>
    s ? `Rp ${Number(s).toLocaleString('id-ID')}` : 'Harga belum diisi';

function Seksi({
    id,
    no,
    judul,
    deskripsi,
    aksi,
    children,
}: {
    id: string;
    no: number;
    judul: string;
    deskripsi?: string;
    aksi?: ReactNode;
    children: ReactNode;
}) {
    return (
        <Muncul>
            <section
                id={id}
                className="scroll-mt-6 overflow-hidden rounded-2xl border bg-card shadow-sm"
            >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 px-4 py-3 sm:px-5">
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                            {no}
                        </span>
                        <div className="min-w-0">
                            <h2 className="leading-tight font-semibold">
                                {judul}
                            </h2>
                            {deskripsi && (
                                <p className="text-xs text-muted-foreground">
                                    {deskripsi}
                                </p>
                            )}
                        </div>
                    </div>
                    {aksi}
                </div>
                <div className="p-4 sm:p-5">{children}</div>
            </section>
        </Muncul>
    );
}

function Saklar({
    nilai,
    onChange,
    label,
}: {
    nilai: boolean;
    onChange: (v: boolean) => void;
    label: string;
}) {
    return (
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border bg-background px-3 py-2.5 text-sm">
            <span className="font-medium">{label}</span>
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
        </label>
    );
}

function Thumb({
    src,
    baru,
    onHapus,
}: {
    src: string;
    baru?: boolean;
    onHapus: () => void;
}) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="group relative aspect-square overflow-hidden rounded-xl border bg-muted"
        >
            <img src={src} alt="" className="size-full object-cover" />
            {baru && (
                <span className="absolute top-1 left-1 rounded-md bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    Baru
                </span>
            )}
            <button
                type="button"
                onClick={onHapus}
                aria-label="Hapus gambar"
                className="absolute top-1 right-1 rounded-full bg-red-600 p-1 text-white opacity-100 shadow transition active:scale-90 sm:opacity-0 sm:group-hover:opacity-100"
            >
                <X className="size-3" />
            </button>
        </motion.div>
    );
}

function ThumbFile({ file, onHapus }: { file: File; onHapus: () => void }) {
    const [url, setUrl] = useState('');
    useEffect(() => {
        const u = URL.createObjectURL(file);
        setUrl(u);
        return () => URL.revokeObjectURL(u);
    }, [file]);
    return url ? <Thumb src={url} baru onHapus={onHapus} /> : null;
}

export default function Form({
    kategori,
    produk: p,
}: {
    kategori: { id: number; nama: string }[];
    produk: Record<string, any> | null;
}) {
    const form = useForm({
        _method: p ? 'put' : 'post',
        kategori_id: p ? String(p.kategori_id) : '',
        nama: p?.nama ?? '',
        merek: p?.merek ?? '',
        deskripsi: p?.deskripsi ?? '',
        spesifikasi: {
            jenis: p?.spesifikasi?.jenis ?? '',
            hasil_akhir: p?.spesifikasi?.hasil_akhir ?? '',
            daya_sebar: p?.spesifikasi?.daya_sebar ?? '',
            waktu_kering: p?.spesifikasi?.waktu_kering ?? '',
        },
        unggulan: !!p?.unggulan,
        aktif: p ? !!p.aktif : true,
        gambar_lama: (p?.gambar ?? []) as string[],
        gambar_baru: [] as File[],
        varian: p
            ? (p.varian as Record<string, any>[]).map(dariServer)
            : [varianBaru()],
    });

    const gulir = useGulir();
    const [aktif, setAktif] = useState(SEKSI[0].id);
    const [seretan, setSeretan] = useState(false);

    /* kunci stabil per varian agar animasi tambah/hapus tidak tertukar */
    const [kunci, setKunci] = useState<number[]>(() =>
        form.data.varian.map((_, i) => i),
    );
    const kunciBerikut = useRef(kunci.length);
    const [tutup, setTutup] = useState<number[]>([]);

    const err = (k: string) => (form.errors as Record<string, string>)[k];
    const jumlahGalat = Object.keys(form.errors).length;
    const setVarian = (i: number, key: keyof Varian, val: string | boolean) =>
        form.setData(
            'varian',
            form.data.varian.map((v, idx) =>
                idx === i ? { ...v, [key]: val } : v,
            ),
        );
    const setSpek = (key: string, val: string) =>
        form.setData('spesifikasi', { ...form.data.spesifikasi, [key]: val });

    /* buka otomatis varian yang punya galat validasi */
    useEffect(() => {
        const bermasalah = kunci.filter((_, i) =>
            Object.keys(form.errors).some((k) => k.startsWith(`varian.${i}.`)),
        );
        if (bermasalah.length)
            setTutup((t) => t.filter((x) => !bermasalah.includes(x)));
    }, [form.errors]); // eslint-disable-line react-hooks/exhaustive-deps

    /* GSAP ScrollTrigger: tandai seksi yang sedang terlihat di navigasi */
    useGSAP(
        () => {
            SEKSI.forEach((s) => {
                ScrollTrigger.create({
                    trigger: `#${s.id}`,
                    start: 'top 45%',
                    end: 'bottom 45%',
                    onToggle: (self) => {
                        if (self.isActive) setAktif(s.id);
                    },
                });
            });
        },
        { dependencies: [kunci.length] },
    );

    const tambahVarian = () => {
        const k = kunciBerikut.current++;
        form.setData('varian', [...form.data.varian, varianBaru()]);
        setKunci((x) => [...x, k]);
        setTimeout(() => gulir(`#varian-${k}`, -90), 120);
    };
    const hapusVarian = (i: number) => {
        form.setData(
            'varian',
            form.data.varian.filter((_, x) => x !== i),
        );
        setKunci((x) => x.filter((_, idx) => idx !== i));
    };
    const toggleTutup = (k: number) =>
        setTutup((t) => (t.includes(k) ? t.filter((x) => x !== k) : [...t, k]));

    const sisaGambar =
        MAKS_GAMBAR -
        form.data.gambar_lama.length -
        form.data.gambar_baru.length;
    const tambahGambar = (files: FileList | File[] | null) => {
        const baru = Array.from(files ?? [])
            .filter((f) => f.type.startsWith('image/'))
            .slice(0, Math.max(sisaGambar, 0));
        if (baru.length)
            form.setData('gambar_baru', [...form.data.gambar_baru, ...baru]);
    };
    const lepas = (e: DragEvent) => {
        e.preventDefault();
        setSeretan(false);
        tambahGambar(e.dataTransfer.files);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(p ? `/admin/produk/${p.id}` : '/admin/produk', {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title={p ? 'Edit Produk' : 'Tambah Produk'} />

            <Muncul y={12}>
                <div className="mb-5">
                    <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                        {p ? 'Edit Produk' : 'Tambah Produk'}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {p
                            ? p.nama
                            : 'Isi info produk, gambar, lalu tambahkan varian warna dan kemasan.'}
                    </p>
                </div>
            </Muncul>

            <div className="lg:grid lg:grid-cols-[180px_1fr] lg:gap-6">
                {/* Navigasi seksi (desktop) */}
                <nav className="hidden lg:block" aria-label="Seksi form">
                    <div className="sticky top-6 space-y-1">
                        {SEKSI.map((s) => (
                            <button
                                key={s.id}
                                type="button"
                                onClick={() => gulir(`#${s.id}`, -24)}
                                className={`relative flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${aktif === s.id ? 'text-blue-600 dark:text-blue-400' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                {aktif === s.id && (
                                    <motion.span
                                        layoutId="nav-seksi-produk"
                                        transition={{
                                            type: 'spring',
                                            stiffness: 500,
                                            damping: 38,
                                        }}
                                        className="absolute inset-0 rounded-lg bg-blue-600/10"
                                    />
                                )}
                                <span className="relative">{s.t}</span>
                            </button>
                        ))}
                    </div>
                </nav>

                <form onSubmit={submit} className="min-w-0 space-y-5">
                    {/* Info utama */}
                    <Seksi
                        id="s-info"
                        no={1}
                        judul="Info utama"
                        deskripsi="Nama, kategori, dan deskripsi produk"
                    >
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Nama produk" error={err('nama')}>
                                <input
                                    className={inputCls}
                                    value={form.data.nama}
                                    onChange={(e) =>
                                        form.setData('nama', e.target.value)
                                    }
                                />
                            </Field>
                            <Field label="Kategori" error={err('kategori_id')}>
                                <select
                                    className={inputCls}
                                    value={form.data.kategori_id}
                                    onChange={(e) =>
                                        form.setData(
                                            'kategori_id',
                                            e.target.value,
                                        )
                                    }
                                >
                                    <option value="">- Pilih -</option>
                                    {kategori.map((k) => (
                                        <option key={k.id} value={k.id}>
                                            {k.nama}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field label="Merek" error={err('merek')}>
                                <input
                                    className={inputCls}
                                    value={form.data.merek}
                                    onChange={(e) =>
                                        form.setData('merek', e.target.value)
                                    }
                                />
                            </Field>
                            <div className="grid gap-2 sm:grid-cols-2 sm:items-end">
                                <Saklar
                                    label="Aktif"
                                    nilai={form.data.aktif}
                                    onChange={(v) => form.setData('aktif', v)}
                                />
                                <Saklar
                                    label="Unggulan"
                                    nilai={form.data.unggulan}
                                    onChange={(v) =>
                                        form.setData('unggulan', v)
                                    }
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <Field
                                    label="Deskripsi"
                                    error={err('deskripsi')}
                                >
                                    <textarea
                                        rows={4}
                                        className={inputCls}
                                        value={form.data.deskripsi}
                                        onChange={(e) =>
                                            form.setData(
                                                'deskripsi',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </Field>
                            </div>
                        </div>
                    </Seksi>

                    {/* Spesifikasi */}
                    <Seksi
                        id="s-spek"
                        no={2}
                        judul="Spesifikasi"
                        deskripsi="Opsional, tampil di halaman produk"
                    >
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <Field label="Jenis cat">
                                <input
                                    className={inputCls}
                                    placeholder="tembok / kayu / besi"
                                    value={form.data.spesifikasi.jenis}
                                    onChange={(e) =>
                                        setSpek('jenis', e.target.value)
                                    }
                                />
                            </Field>
                            <Field label="Hasil akhir">
                                <input
                                    className={inputCls}
                                    placeholder="doff / glossy / satin"
                                    value={form.data.spesifikasi.hasil_akhir}
                                    onChange={(e) =>
                                        setSpek('hasil_akhir', e.target.value)
                                    }
                                />
                            </Field>
                            <Field label="Daya sebar">
                                <input
                                    className={inputCls}
                                    placeholder="10-12 m2/L"
                                    value={form.data.spesifikasi.daya_sebar}
                                    onChange={(e) =>
                                        setSpek('daya_sebar', e.target.value)
                                    }
                                />
                            </Field>
                            <Field label="Waktu kering">
                                <input
                                    className={inputCls}
                                    placeholder="2 jam"
                                    value={form.data.spesifikasi.waktu_kering}
                                    onChange={(e) =>
                                        setSpek('waktu_kering', e.target.value)
                                    }
                                />
                            </Field>
                        </div>
                    </Seksi>

                    {/* Gambar */}
                    <Seksi
                        id="s-gambar"
                        no={3}
                        judul="Gambar"
                        deskripsi={`Maks. ${MAKS_GAMBAR}, JPG/PNG/WebP, 2 MB per file`}
                        aksi={
                            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold">
                                {MAKS_GAMBAR - sisaGambar}/{MAKS_GAMBAR}
                            </span>
                        }
                    >
                        <motion.div
                            layout
                            className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5"
                        >
                            <AnimatePresence>
                                {form.data.gambar_lama.map((g) => (
                                    <Thumb
                                        key={g}
                                        src={`/storage/${g}`}
                                        onHapus={() =>
                                            form.setData(
                                                'gambar_lama',
                                                form.data.gambar_lama.filter(
                                                    (x) => x !== g,
                                                ),
                                            )
                                        }
                                    />
                                ))}
                                {form.data.gambar_baru.map((f, i) => (
                                    <ThumbFile
                                        key={`${f.name}-${f.size}-${f.lastModified}`}
                                        file={f}
                                        onHapus={() =>
                                            form.setData(
                                                'gambar_baru',
                                                form.data.gambar_baru.filter(
                                                    (_, x) => x !== i,
                                                ),
                                            )
                                        }
                                    />
                                ))}
                            </AnimatePresence>
                        </motion.div>

                        <label
                            onDragOver={(e) => {
                                e.preventDefault();
                                setSeretan(true);
                            }}
                            onDragLeave={() => setSeretan(false)}
                            onDrop={lepas}
                            className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                                sisaGambar <= 0
                                    ? 'pointer-events-none opacity-50'
                                    : seretan
                                      ? 'border-blue-500 bg-blue-500/5'
                                      : 'hover:border-blue-500/60 hover:bg-muted/40'
                            }`}
                        >
                            <ImagePlus className="size-7 text-blue-600" />
                            <span className="text-sm font-medium">
                                Ketuk atau seret gambar ke sini
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {sisaGambar > 0
                                    ? `Sisa slot: ${sisaGambar}`
                                    : 'Slot gambar penuh'}
                            </span>
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="sr-only"
                                disabled={sisaGambar <= 0}
                                onChange={(e) => {
                                    tambahGambar(e.target.files);
                                    e.target.value = '';
                                }}
                            />
                        </label>
                        {err('gambar_baru') && (
                            <div className="mt-2 text-xs text-red-600">
                                {err('gambar_baru')}
                            </div>
                        )}
                    </Seksi>

                    {/* Varian */}
                    <Seksi
                        id="s-varian"
                        no={4}
                        judul="Varian (warna + kemasan)"
                        deskripsi={`${form.data.varian.length} varian`}
                        aksi={
                            <button
                                type="button"
                                onClick={tambahVarian}
                                className="flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-sm font-medium text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 active:scale-95"
                            >
                                <Plus className="size-4" /> Tambah
                            </button>
                        }
                    >
                        {err('varian') && (
                            <div className="mb-3 text-xs text-red-600">
                                {err('varian')}
                            </div>
                        )}

                        <div className="space-y-3">
                            <AnimatePresence initial={false}>
                                {form.data.varian.map((v, i) => {
                                    const k = kunci[i];
                                    const terbuka = !tutup.includes(k);
                                    const bermasalah = Object.keys(
                                        form.errors,
                                    ).some((e) => e.startsWith(`varian.${i}.`));
                                    return (
                                        <motion.div
                                            key={k}
                                            id={`varian-${k}`}
                                            layout="position"
                                            initial={{
                                                opacity: 0,
                                                y: 16,
                                                scale: 0.98,
                                            }}
                                            animate={{
                                                opacity: 1,
                                                y: 0,
                                                scale: 1,
                                            }}
                                            exit={{
                                                opacity: 0,
                                                scale: 0.96,
                                                height: 0,
                                                marginTop: 0,
                                            }}
                                            transition={{
                                                duration: 0.3,
                                                ease: EASE,
                                            }}
                                            className={`scroll-mt-24 overflow-hidden rounded-xl border bg-background ${bermasalah ? 'border-red-500/60' : ''}`}
                                        >
                                            <div className="flex items-center gap-3 px-3 py-3 sm:px-4">
                                                <span
                                                    className="size-8 shrink-0 rounded-lg border shadow-inner"
                                                    style={{
                                                        background:
                                                            v.warna_hex ||
                                                            'transparent',
                                                    }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        toggleTutup(k)
                                                    }
                                                    className="min-w-0 flex-1 text-left"
                                                >
                                                    <div className="truncate text-sm font-semibold">
                                                        {v.nama_warna ||
                                                            `Varian ${i + 1}`}
                                                        {v.label_ukuran && (
                                                            <span className="font-normal text-muted-foreground">
                                                                {' '}
                                                                ·{' '}
                                                                {v.label_ukuran}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="truncate text-xs text-muted-foreground">
                                                        {v.sku ||
                                                            'SKU belum diisi'}{' '}
                                                        · {rp(v.harga)} · stok{' '}
                                                        {v.stok}
                                                    </div>
                                                </button>
                                                {bermasalah && (
                                                    <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[11px] font-semibold text-red-600">
                                                        Periksa isian
                                                    </span>
                                                )}
                                                {!v.aktif && (
                                                    <span className="hidden rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground sm:inline">
                                                        Nonaktif
                                                    </span>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        toggleTutup(k)
                                                    }
                                                    aria-label={
                                                        terbuka
                                                            ? 'Ciutkan'
                                                            : 'Buka'
                                                    }
                                                    className="rounded-lg p-1.5 hover:bg-muted"
                                                >
                                                    <ChevronDown
                                                        className={`size-4 transition-transform duration-300 ${terbuka ? 'rotate-180' : ''}`}
                                                    />
                                                </button>
                                            </div>

                                            <AnimatePresence initial={false}>
                                                {terbuka && (
                                                    <motion.div
                                                        initial={{
                                                            height: 0,
                                                            opacity: 0,
                                                        }}
                                                        animate={{
                                                            height: 'auto',
                                                            opacity: 1,
                                                        }}
                                                        exit={{
                                                            height: 0,
                                                            opacity: 0,
                                                        }}
                                                        transition={{
                                                            duration: 0.3,
                                                            ease: EASE,
                                                        }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="grid gap-3 border-t p-3 sm:grid-cols-2 sm:p-4 lg:grid-cols-3 xl:grid-cols-4">
                                                            <Field
                                                                label="SKU"
                                                                error={err(
                                                                    `varian.${i}.sku`,
                                                                )}
                                                            >
                                                                <input
                                                                    className={
                                                                        inputCls
                                                                    }
                                                                    value={
                                                                        v.sku
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setVarian(
                                                                            i,
                                                                            'sku',
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />
                                                            </Field>
                                                            <Field
                                                                label="Nama warna"
                                                                error={err(
                                                                    `varian.${i}.nama_warna`,
                                                                )}
                                                            >
                                                                <input
                                                                    className={
                                                                        inputCls
                                                                    }
                                                                    value={
                                                                        v.nama_warna
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setVarian(
                                                                            i,
                                                                            'nama_warna',
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />
                                                            </Field>
                                                            <Field
                                                                label="Kode warna"
                                                                error={err(
                                                                    `varian.${i}.kode_warna`,
                                                                )}
                                                            >
                                                                <input
                                                                    className={
                                                                        inputCls
                                                                    }
                                                                    value={
                                                                        v.kode_warna
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setVarian(
                                                                            i,
                                                                            'kode_warna',
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />
                                                            </Field>
                                                            <Field
                                                                label="Warna (swatch)"
                                                                error={err(
                                                                    `varian.${i}.warna_hex`,
                                                                )}
                                                            >
                                                                <input
                                                                    type="color"
                                                                    className="h-9 w-full cursor-pointer rounded border"
                                                                    value={
                                                                        v.warna_hex ||
                                                                        '#ffffff'
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setVarian(
                                                                            i,
                                                                            'warna_hex',
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />
                                                            </Field>
                                                            <Field
                                                                label="Ukuran kemasan"
                                                                error={err(
                                                                    `varian.${i}.label_ukuran`,
                                                                )}
                                                            >
                                                                <input
                                                                    className={
                                                                        inputCls
                                                                    }
                                                                    placeholder="5 Kg / 20 Liter"
                                                                    value={
                                                                        v.label_ukuran
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setVarian(
                                                                            i,
                                                                            'label_ukuran',
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />
                                                            </Field>
                                                            <Field
                                                                label="Harga jual"
                                                                error={err(
                                                                    `varian.${i}.harga`,
                                                                )}
                                                            >
                                                                <input
                                                                    type="number"
                                                                    min={0}
                                                                    inputMode="numeric"
                                                                    className={
                                                                        inputCls
                                                                    }
                                                                    value={
                                                                        v.harga
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setVarian(
                                                                            i,
                                                                            'harga',
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />
                                                            </Field>
                                                            <Field
                                                                label="Harga coret"
                                                                error={err(
                                                                    `varian.${i}.harga_coret`,
                                                                )}
                                                            >
                                                                <input
                                                                    type="number"
                                                                    min={0}
                                                                    inputMode="numeric"
                                                                    className={
                                                                        inputCls
                                                                    }
                                                                    value={
                                                                        v.harga_coret
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setVarian(
                                                                            i,
                                                                            'harga_coret',
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />
                                                            </Field>
                                                            <Field
                                                                label="Harga modal (HPP)"
                                                                error={err(
                                                                    `varian.${i}.harga_modal`,
                                                                )}
                                                            >
                                                                <input
                                                                    type="number"
                                                                    min={0}
                                                                    inputMode="numeric"
                                                                    className={
                                                                        inputCls
                                                                    }
                                                                    value={
                                                                        v.harga_modal
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setVarian(
                                                                            i,
                                                                            'harga_modal',
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />
                                                            </Field>
                                                            <Field
                                                                label="Berat (gram)"
                                                                error={err(
                                                                    `varian.${i}.berat_gram`,
                                                                )}
                                                            >
                                                                <input
                                                                    type="number"
                                                                    min={1}
                                                                    inputMode="numeric"
                                                                    className={
                                                                        inputCls
                                                                    }
                                                                    value={
                                                                        v.berat_gram
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setVarian(
                                                                            i,
                                                                            'berat_gram',
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />
                                                            </Field>
                                                            {v.id === null ? (
                                                                <Field
                                                                    label="Stok awal"
                                                                    error={err(
                                                                        `varian.${i}.stok`,
                                                                    )}
                                                                >
                                                                    <input
                                                                        type="number"
                                                                        min={0}
                                                                        inputMode="numeric"
                                                                        className={
                                                                            inputCls
                                                                        }
                                                                        value={
                                                                            v.stok
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            setVarian(
                                                                                i,
                                                                                'stok',
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                            )
                                                                        }
                                                                    />
                                                                </Field>
                                                            ) : (
                                                                <Field label="Stok saat ini">
                                                                    <div className="rounded-lg bg-muted/50 px-3 py-2 text-sm">
                                                                        {v.stok}{' '}
                                                                        <span className="text-xs text-muted-foreground">
                                                                            (ubah
                                                                            di
                                                                            menu
                                                                            Stok)
                                                                        </span>
                                                                    </div>
                                                                </Field>
                                                            )}
                                                            <Field
                                                                label="Stok minimum"
                                                                error={err(
                                                                    `varian.${i}.stok_minimum`,
                                                                )}
                                                            >
                                                                <input
                                                                    type="number"
                                                                    min={0}
                                                                    inputMode="numeric"
                                                                    className={
                                                                        inputCls
                                                                    }
                                                                    value={
                                                                        v.stok_minimum
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setVarian(
                                                                            i,
                                                                            'stok_minimum',
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />
                                                            </Field>
                                                            <div className="flex items-end">
                                                                <Saklar
                                                                    label="Aktif"
                                                                    nilai={
                                                                        v.aktif
                                                                    }
                                                                    onChange={(
                                                                        val,
                                                                    ) =>
                                                                        setVarian(
                                                                            i,
                                                                            'aktif',
                                                                            val,
                                                                        )
                                                                    }
                                                                />
                                                            </div>
                                                        </div>
                                                        {form.data.varian
                                                            .length > 1 && (
                                                            <div className="flex justify-end border-t bg-muted/20 px-3 py-2 sm:px-4">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        hapusVarian(
                                                                            i,
                                                                        )
                                                                    }
                                                                    className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-500/10 active:scale-95"
                                                                >
                                                                    <Trash2 className="size-4" />{' '}
                                                                    Hapus varian
                                                                </button>
                                                            </div>
                                                        )}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>
                    </Seksi>

                    {/* Bar aksi menempel di bawah */}
                    <div className="sticky bottom-0 z-20 -mx-1 flex items-center justify-between gap-3 rounded-2xl border bg-background/90 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg backdrop-blur">
                        <div className="min-w-0 text-xs text-muted-foreground">
                            {jumlahGalat > 0 ? (
                                <span className="font-semibold text-red-600">
                                    {jumlahGalat} isian perlu diperbaiki
                                </span>
                            ) : form.isDirty ? (
                                'Ada perubahan belum disimpan'
                            ) : (
                                'Belum ada perubahan'
                            )}
                        </div>
                        <div className="flex shrink-0 gap-2">
                            <Link
                                href="/admin/produk"
                                className="rounded-xl border px-4 py-2 text-sm font-medium transition hover:bg-muted active:scale-95"
                            >
                                Batal
                            </Link>
                            <button
                                disabled={form.processing}
                                className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 active:scale-95 disabled:opacity-50"
                            >
                                {form.processing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}

Form.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
