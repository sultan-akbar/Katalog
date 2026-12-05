import { Head, useForm } from '@inertiajs/react';
import { Check, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
    FormEvent,
    ReactNode,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { Saklar } from '@/components/admin/kontrol';
import { Card, Field, inputCls } from '@/components/admin/ui';
import { Muncul } from '@/components/toko/gerak';
import PencarianLokasi from '@/components/toko/pencarian-lokasi';
import { useGulir } from '@/components/toko/smooth-scroll';
import AdminLayout from '@/layouts/admin-layout';
import { ScrollTrigger, useGSAP } from '@/lib/gerak';

type TarifServer = {
    nama_zona?: string;
    kota_id_ro?: number | null;
    tarif_dasar?: number;
    tarif_per_kg?: number;
    berat_gratis_gram?: number;
    gratis_ongkir_minimal?: number | null;
    estimasi?: string | null;
    aktif?: boolean;
};
type Props = {
    toko: {
        nama: string;
        logo: string | null;
        telepon: string;
        whatsapp: string;
        email: string;
        alamat: string;
    };
    pengiriman: {
        kota_asal_id_ro: string | number | null;
        kota_asal_nama: string;
        ekspedisi_aktif: string[];
        kurir_toko_aktif: boolean;
        ambil_di_toko_aktif: boolean;
        tarif: TarifServer[];
    };
    pembayaran: { jam_batas_bayar: number };
    ekspedisi: string[];
};
type Tarif = {
    nama_zona: string;
    kota_id_ro: string;
    tarif_dasar: string;
    tarif_per_kg: string;
    berat_gratis_gram: string;
    gratis_ongkir_minimal: string;
    estimasi: string;
    aktif: boolean;
};

const EASE = [0.22, 1, 0.36, 1] as const;
const SEKSI = [
    { id: 's-toko', t: 'Informasi toko' },
    { id: 's-kirim', t: 'Pengiriman' },
    { id: 's-bayar', t: 'Pembayaran' },
];

const teks = (v: string | number | null | undefined) =>
    v === null || v === undefined ? '' : String(v);
const tarifKosong = (): Tarif => ({
    nama_zona: '',
    kota_id_ro: '',
    tarif_dasar: '',
    tarif_per_kg: '0',
    berat_gratis_gram: '0',
    gratis_ongkir_minimal: '',
    estimasi: '',
    aktif: true,
});

function Seksi({
    id,
    no,
    judul,
    info,
    children,
}: {
    id: string;
    no: number;
    judul: string;
    info?: string;
    children: ReactNode;
}) {
    return (
        <Muncul>
            <section
                id={id}
                className="scroll-mt-[calc(var(--admin-header,0px)+1rem)]"
            >
                <Card className="overflow-hidden">
                    <div className="flex items-center gap-3 border-b bg-muted/30 px-4 py-3 sm:px-5">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                            {no}
                        </span>
                        <div className="min-w-0">
                            <h2 className="leading-tight font-semibold">
                                {judul}
                            </h2>
                            {info && (
                                <p className="text-xs text-muted-foreground">
                                    {info}
                                </p>
                            )}
                        </div>
                    </div>
                    <div className="p-4 sm:p-5">{children}</div>
                </Card>
            </section>
        </Muncul>
    );
}

function TombolSimpan({
    memproses,
    label,
}: {
    memproses: boolean;
    label: string;
}) {
    return (
        <button
            disabled={memproses}
            className="w-full rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 active:scale-95 disabled:opacity-50 sm:w-auto"
        >
            {memproses ? 'Menyimpan...' : label}
        </button>
    );
}

function BagianToko({ toko }: { toko: Props['toko'] }) {
    const f = useForm({
        nama: toko.nama,
        telepon: toko.telepon ?? '',
        whatsapp: toko.whatsapp ?? '',
        email: toko.email ?? '',
        alamat: toko.alamat ?? '',
        logo: null as File | null,
        hapus_logo: false,
    });
    const pratinjau = useMemo(
        () => (f.data.logo ? URL.createObjectURL(f.data.logo) : null),
        [f.data.logo],
    );
    useEffect(
        () => () => {
            if (pratinjau) URL.revokeObjectURL(pratinjau);
        },
        [pratinjau],
    );
    const src =
        pratinjau ??
        (toko.logo && !f.data.hapus_logo ? `/storage/${toko.logo}` : null);

    const simpan = (e: FormEvent) => {
        e.preventDefault();
        f.post('/admin/pengaturan/toko', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                f.setData('logo', null);
                f.setData('hapus_logo', false);
            },
        });
    };

    return (
        <Seksi
            id="s-toko"
            no={1}
            judul="Informasi toko"
            info="Tampil di header, footer, dan halaman kontak toko."
        >
            <form onSubmit={simpan} className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center">
                    <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border bg-muted/40">
                        <AnimatePresence mode="wait" initial={false}>
                            {src ? (
                                <motion.img
                                    key={src}
                                    src={src}
                                    alt="Logo"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="size-full object-contain"
                                />
                            ) : (
                                <ImagePlus className="size-7 text-muted-foreground" />
                            )}
                        </AnimatePresence>
                    </div>
                    <div className="min-w-0 space-y-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-card px-4 py-2 text-sm font-medium transition hover:bg-muted active:scale-95">
                            <ImagePlus className="size-4" /> Pilih logo
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(e) => {
                                    f.setData(
                                        'logo',
                                        e.target.files?.[0] ?? null,
                                    );
                                    f.setData('hapus_logo', false);
                                }}
                            />
                        </label>
                        <div className="truncate text-xs text-muted-foreground">
                            {f.data.logo
                                ? f.data.logo.name
                                : 'JPG, PNG, atau WebP'}
                        </div>
                        {toko.logo && (
                            <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <input
                                    type="checkbox"
                                    checked={f.data.hapus_logo}
                                    onChange={(e) =>
                                        f.setData(
                                            'hapus_logo',
                                            e.target.checked,
                                        )
                                    }
                                />{' '}
                                Hapus logo
                            </label>
                        )}
                        {f.errors.logo && (
                            <div className="text-xs text-red-600">
                                {f.errors.logo}
                            </div>
                        )}
                    </div>
                </div>
                <Field label="Nama toko" error={f.errors.nama}>
                    <input
                        className={inputCls}
                        value={f.data.nama}
                        onChange={(e) => f.setData('nama', e.target.value)}
                    />
                </Field>
                <Field label="Email" error={f.errors.email}>
                    <input
                        type="email"
                        className={inputCls}
                        value={f.data.email}
                        onChange={(e) => f.setData('email', e.target.value)}
                    />
                </Field>
                <Field label="Telepon" error={f.errors.telepon}>
                    <input
                        className={inputCls}
                        inputMode="tel"
                        value={f.data.telepon}
                        onChange={(e) => f.setData('telepon', e.target.value)}
                    />
                </Field>
                <Field label="WhatsApp" error={f.errors.whatsapp}>
                    <input
                        className={inputCls}
                        inputMode="tel"
                        placeholder="628123456789"
                        value={f.data.whatsapp}
                        onChange={(e) => f.setData('whatsapp', e.target.value)}
                    />
                </Field>
                <div className="sm:col-span-2">
                    <Field label="Alamat toko" error={f.errors.alamat}>
                        <textarea
                            rows={3}
                            className={inputCls}
                            value={f.data.alamat}
                            onChange={(e) =>
                                f.setData('alamat', e.target.value)
                            }
                        />
                    </Field>
                </div>
                <div className="sm:col-span-2">
                    <TombolSimpan
                        memproses={f.processing}
                        label="Simpan informasi toko"
                    />
                </div>
            </form>
        </Seksi>
    );
}

function BagianPengiriman({
    data,
    ekspedisi,
}: {
    data: Props['pengiriman'];
    ekspedisi: string[];
}) {
    const f = useForm({
        kota_asal_id_ro: teks(data.kota_asal_id_ro),
        kota_asal_nama: teks(data.kota_asal_nama),
        ekspedisi_aktif: data.ekspedisi_aktif,
        kurir_toko_aktif: data.kurir_toko_aktif,
        ambil_di_toko_aktif: data.ambil_di_toko_aktif,
        tarif: data.tarif.map((t): Tarif => ({
            nama_zona: teks(t.nama_zona),
            kota_id_ro: teks(t.kota_id_ro),
            tarif_dasar: teks(t.tarif_dasar),
            tarif_per_kg: teks(t.tarif_per_kg ?? 0),
            berat_gratis_gram: teks(t.berat_gratis_gram ?? 0),
            gratis_ongkir_minimal: teks(t.gratis_ongkir_minimal),
            estimasi: teks(t.estimasi),
            aktif: t.aktif ?? true,
        })),
    });
    const err = (k: string) => (f.errors as Record<string, string>)[k];

    /* kunci stabil per zona agar animasi tambah/hapus tidak tertukar */
    const [kunci, setKunci] = useState<number[]>(() =>
        f.data.tarif.map((_, i) => i),
    );
    const kunciBerikut = useRef(kunci.length);

    const toggleEks = (kode: string) =>
        f.setData(
            'ekspedisi_aktif',
            f.data.ekspedisi_aktif.includes(kode)
                ? f.data.ekspedisi_aktif.filter((x) => x !== kode)
                : [...f.data.ekspedisi_aktif, kode],
        );
    const ubahTarif = (i: number, patch: Partial<Tarif>) =>
        f.setData(
            'tarif',
            f.data.tarif.map((t, x) => (x === i ? { ...t, ...patch } : t)),
        );
    const tambahZona = () => {
        f.setData('tarif', [...f.data.tarif, tarifKosong()]);
        setKunci((x) => [...x, kunciBerikut.current++]);
    };
    const hapusZona = (i: number) => {
        f.setData(
            'tarif',
            f.data.tarif.filter((_, x) => x !== i),
        );
        setKunci((x) => x.filter((_, idx) => idx !== i));
    };
    const simpan = (e: FormEvent) => {
        e.preventDefault();
        f.put('/admin/pengaturan/pengiriman', { preserveScroll: true });
    };

    return (
        <Seksi
            id="s-kirim"
            no={2}
            judul="Pengiriman"
            info="Asal kirim, ekspedisi yang ditawarkan, kurir toko, dan ambil di toko."
        >
            <form onSubmit={simpan} className="space-y-6">
                <div>
                    <div className="mb-1 text-sm font-medium">
                        Cari lokasi asal pengiriman
                    </div>
                    <PencarianLokasi
                        onPilih={(l) =>
                            f.setData({
                                ...f.data,
                                kota_asal_id_ro: String(l.id),
                                kota_asal_nama: l.label,
                            })
                        }
                    />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                        label="ID lokasi asal (RajaOngkir)"
                        error={f.errors.kota_asal_id_ro}
                    >
                        <input
                            type="number"
                            inputMode="numeric"
                            className={inputCls}
                            value={f.data.kota_asal_id_ro}
                            onChange={(e) =>
                                f.setData('kota_asal_id_ro', e.target.value)
                            }
                        />
                    </Field>
                    <Field
                        label="Nama lokasi asal (catatan)"
                        error={f.errors.kota_asal_nama}
                    >
                        <input
                            className={inputCls}
                            placeholder="Jakarta Timur"
                            value={f.data.kota_asal_nama}
                            onChange={(e) =>
                                f.setData('kota_asal_nama', e.target.value)
                            }
                        />
                    </Field>
                </div>

                <div>
                    <div className="mb-2 text-sm font-medium">
                        Ekspedisi aktif
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {ekspedisi.map((k) => {
                            const on = f.data.ekspedisi_aktif.includes(k);
                            return (
                                <motion.button
                                    key={k}
                                    type="button"
                                    whileTap={{ scale: 0.94 }}
                                    aria-pressed={on}
                                    onClick={() => toggleEks(k)}
                                    className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm uppercase transition-colors ${on ? 'border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-300' : 'bg-card hover:bg-muted'}`}
                                >
                                    <AnimatePresence initial={false}>
                                        {on && (
                                            <motion.span
                                                initial={{
                                                    width: 0,
                                                    opacity: 0,
                                                }}
                                                animate={{
                                                    width: 'auto',
                                                    opacity: 1,
                                                }}
                                                exit={{ width: 0, opacity: 0 }}
                                                className="overflow-hidden"
                                            >
                                                <Check className="size-3.5" />
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                    {k}
                                </motion.button>
                            );
                        })}
                    </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    <Saklar
                        label="Kurir toko aktif"
                        hint="Pengantaran dengan kurir sendiri"
                        nilai={f.data.kurir_toko_aktif}
                        onChange={(v) => f.setData('kurir_toko_aktif', v)}
                    />
                    <Saklar
                        label="Ambil di toko aktif"
                        hint="Pembeli mengambil sendiri"
                        nilai={f.data.ambil_di_toko_aktif}
                        onChange={(v) => f.setData('ambil_di_toko_aktif', v)}
                    />
                </div>

                <div>
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium">
                                Tarif kurir toko per zona
                            </div>
                            <div className="text-xs text-muted-foreground">
                                Kosongkan ID lokasi agar zona berlaku untuk
                                semua tujuan. Tarif = dasar + (kelebihan berat
                                dari batas gratis × tarif/kg).
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={tambahZona}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-sm font-medium text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 active:scale-95"
                        >
                            <Plus className="size-4" /> Zona
                        </button>
                    </div>

                    <div className="space-y-3">
                        {f.data.tarif.length === 0 && (
                            <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                                Belum ada zona tarif.
                            </div>
                        )}
                        <AnimatePresence initial={false}>
                            {f.data.tarif.map((t, i) => (
                                <motion.div
                                    key={kunci[i]}
                                    layout="position"
                                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{
                                        opacity: 0,
                                        scale: 0.96,
                                        height: 0,
                                    }}
                                    transition={{ duration: 0.3, ease: EASE }}
                                    className="overflow-hidden"
                                >
                                    <div className="grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2 lg:grid-cols-4">
                                        <Field
                                            label="Nama zona"
                                            error={err(`tarif.${i}.nama_zona`)}
                                        >
                                            <input
                                                className={inputCls}
                                                value={t.nama_zona}
                                                onChange={(e) =>
                                                    ubahTarif(i, {
                                                        nama_zona:
                                                            e.target.value,
                                                    })
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="Tarif dasar (Rp)"
                                            error={err(
                                                `tarif.${i}.tarif_dasar`,
                                            )}
                                        >
                                            <input
                                                type="number"
                                                min={0}
                                                inputMode="numeric"
                                                className={inputCls}
                                                value={t.tarif_dasar}
                                                onChange={(e) =>
                                                    ubahTarif(i, {
                                                        tarif_dasar:
                                                            e.target.value,
                                                    })
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="Tarif per kg (Rp)"
                                            error={err(
                                                `tarif.${i}.tarif_per_kg`,
                                            )}
                                        >
                                            <input
                                                type="number"
                                                min={0}
                                                inputMode="numeric"
                                                className={inputCls}
                                                value={t.tarif_per_kg}
                                                onChange={(e) =>
                                                    ubahTarif(i, {
                                                        tarif_per_kg:
                                                            e.target.value,
                                                    })
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="Berat gratis (gram)"
                                            error={err(
                                                `tarif.${i}.berat_gratis_gram`,
                                            )}
                                        >
                                            <input
                                                type="number"
                                                min={0}
                                                inputMode="numeric"
                                                className={inputCls}
                                                value={t.berat_gratis_gram}
                                                onChange={(e) =>
                                                    ubahTarif(i, {
                                                        berat_gratis_gram:
                                                            e.target.value,
                                                    })
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="Gratis ongkir min. belanja"
                                            error={err(
                                                `tarif.${i}.gratis_ongkir_minimal`,
                                            )}
                                        >
                                            <input
                                                type="number"
                                                min={0}
                                                inputMode="numeric"
                                                className={inputCls}
                                                value={t.gratis_ongkir_minimal}
                                                onChange={(e) =>
                                                    ubahTarif(i, {
                                                        gratis_ongkir_minimal:
                                                            e.target.value,
                                                    })
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="Estimasi"
                                            error={err(`tarif.${i}.estimasi`)}
                                        >
                                            <input
                                                className={inputCls}
                                                placeholder="1-2 hari"
                                                value={t.estimasi}
                                                onChange={(e) =>
                                                    ubahTarif(i, {
                                                        estimasi:
                                                            e.target.value,
                                                    })
                                                }
                                            />
                                        </Field>
                                        <div className="flex items-end sm:col-span-2 lg:col-span-2">
                                            <div className="flex w-full items-center justify-between gap-2">
                                                <div className="flex-1">
                                                    <Saklar
                                                        label="Zona aktif"
                                                        nilai={t.aktif}
                                                        onChange={(v) =>
                                                            ubahTarif(i, {
                                                                aktif: v,
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => hapusZona(i)}
                                                    aria-label="Hapus zona"
                                                    className="rounded-lg p-2.5 text-red-600 transition hover:bg-red-500/10 active:scale-90"
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                <TombolSimpan
                    memproses={f.processing}
                    label="Simpan pengiriman"
                />
            </form>
        </Seksi>
    );
}

function BagianPembayaran({ data }: { data: Props['pembayaran'] }) {
    const f = useForm({ jam_batas_bayar: String(data.jam_batas_bayar) });
    const simpan = (e: FormEvent) => {
        e.preventDefault();
        f.put('/admin/pengaturan/pembayaran', { preserveScroll: true });
    };

    return (
        <Seksi
            id="s-bayar"
            no={3}
            judul="Pembayaran"
            info="Kunci API Tripay dan RajaOngkir disimpan di file .env server, bukan di sini, demi keamanan."
        >
            <form onSubmit={simpan} className="flex flex-wrap items-end gap-4">
                <div className="w-full sm:max-w-xs">
                    <Field
                        label="Batas waktu bayar (jam)"
                        error={f.errors.jam_batas_bayar}
                    >
                        <input
                            type="number"
                            min={1}
                            max={168}
                            inputMode="numeric"
                            className={inputCls}
                            value={f.data.jam_batas_bayar}
                            onChange={(e) =>
                                f.setData('jam_batas_bayar', e.target.value)
                            }
                        />
                    </Field>
                </div>
                <TombolSimpan memproses={f.processing} label="Simpan" />
            </form>
            <p className="mt-3 text-xs text-muted-foreground">
                Pesanan yang tidak dibayar sampai batas ini akan kedaluwarsa dan
                stoknya dilepas.
            </p>
        </Seksi>
    );
}

export default function Pengaturan({
    toko,
    pengiriman,
    pembayaran,
    ekspedisi,
}: Props) {
    const gulir = useGulir();
    const [aktif, setAktif] = useState(SEKSI[0].id);

    /* GSAP ScrollTrigger: tandai seksi yang sedang terlihat di navigasi samping */
    useGSAP(() => {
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
    }, []);

    return (
        <>
            <Head title="Pengaturan" />

            <Muncul y={12}>
                <div className="mb-5">
                    <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                        Pengaturan
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Konfigurasi toko, pengiriman, dan pembayaran.
                    </p>
                </div>
            </Muncul>

            <div className="lg:grid lg:grid-cols-[180px_1fr] lg:gap-6">
                <nav className="hidden lg:block" aria-label="Seksi pengaturan">
                    <div className="sticky top-[calc(var(--admin-header,0px)+1.5rem)] space-y-1">
                        {SEKSI.map((s) => (
                            <button
                                key={s.id}
                                type="button"
                                onClick={() => gulir(`#${s.id}`, -24)}
                                className={`relative flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${aktif === s.id ? 'text-blue-600 dark:text-blue-400' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                {aktif === s.id && (
                                    <motion.span
                                        layoutId="nav-seksi-pengaturan"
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

                <div className="min-w-0 space-y-5 lg:space-y-6">
                    <BagianToko key={JSON.stringify(toko)} toko={toko} />
                    <BagianPengiriman
                        key={JSON.stringify(pengiriman)}
                        data={pengiriman}
                        ekspedisi={ekspedisi}
                    />
                    <BagianPembayaran
                        key={pembayaran.jam_batas_bayar}
                        data={pembayaran}
                    />
                </div>
            </div>
        </>
    );
}

Pengaturan.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
