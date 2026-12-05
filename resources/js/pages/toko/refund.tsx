import { Head, Link, useForm } from '@inertiajs/react';
import {
    Banknote,
    Check,
    CheckCircle2,
    Clock,
    FileVideo,
    ImagePlus,
    Minus,
    Plus,
    RefreshCw,
    ShieldAlert,
    X,
    XCircle,
} from 'lucide-react';
import { FormEvent, ReactNode, useEffect, useMemo } from 'react';
import { Bidang, Masukan, Pesan, TombolAuth } from '@/components/auth/bidang';
import FlashToko from '@/components/toko/flash';
import { GayaHias } from '@/components/toko/hias';
import { rupiah } from '@/lib/format';
import StoreLayout from '@/layouts/store-layout';

type Item = {
    id: number;
    nama: string;
    varian: string | null;
    harga: number;
    jumlah: number;
};
type Klaim = {
    nomor: string;
    status: string;
    alasan: string;
    deskripsi: string;
    tanggal: string;
    video: string;
    foto: string[];
    item: {
        item_id: number;
        nama: string;
        varian: string | null;
        jumlah: number;
        harga: number;
    }[];
    nominal_diajukan: number;
    solusi_diminta: string;
    solusi_final: string | null;
    nominal_disetujui: number | null;
    catatan_admin: string | null;
    referensi: string | null;
};
type Props = {
    pesanan: { nomor: string; status: string; total: number };
    item: Item[];
    halangan: string | null;
    alasan: Record<string, string>;
    batas_jam: number;
    klaim: Klaim | null;
};

const mb = (b: number) => `${(b / 1048576).toFixed(1)} MB`;
const inputArea =
    'w-full rounded-xl border border-input bg-background px-4 py-3 text-[15px] outline-none transition focus:border-sw-biru focus:ring-4 focus:ring-sw-biru/15';

/* kartu bernomor untuk tiap langkah formulir */
function Langkah({
    no,
    judul,
    selesai,
    kelas = '',
    children,
}: {
    no: number;
    judul: string;
    selesai?: boolean;
    kelas?: string;
    children: ReactNode;
}) {
    return (
        <section
            className={`rounded-2xl border bg-card p-4 shadow-sm ${kelas}`}
        >
            <div className="mb-3 flex items-center gap-2.5">
                <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white transition-colors duration-500 ${selesai ? 'bg-emerald-500' : 'bg-gradient-to-br from-sw-biru to-sw-navy'}`}
                >
                    {selesai ? (
                        <Check
                            key="ok"
                            className="hs-pop size-3.5 [stroke-width:3.5]"
                        />
                    ) : (
                        no
                    )}
                </span>
                <h2 className="font-bold tracking-tight">{judul}</h2>
            </div>
            {children}
        </section>
    );
}

function Kartu({
    children,
    kelas = '',
}: {
    children: ReactNode;
    kelas?: string;
}) {
    return (
        <section
            className={`rounded-2xl border bg-card p-4 shadow-sm ${kelas}`}
        >
            {children}
        </section>
    );
}

const TAHAP = ['Diajukan', 'Diperiksa', 'Selesai'];

function StatusKlaim({ k }: { k: Klaim }) {
    const peta: Record<
        string,
        {
            judul: string;
            teks: string;
            grad: string;
            ikon: ReactNode;
            tahap: number;
        }
    > = {
        diajukan: {
            judul: 'Sedang diverifikasi',
            teks: 'Tim kami memeriksa bukti Anda (maksimal 3 hari kerja).',
            grad: 'from-amber-500 to-orange-500',
            ikon: <Clock className="size-7" />,
            tahap: 1,
        },
        disetujui: {
            judul: 'Klaim disetujui',
            teks:
                k.solusi_final === 'tukar'
                    ? 'Barang pengganti sedang diproses.'
                    : `Pengembalian dana ${rupiah(k.nominal_disetujui ?? 0)} sedang diproses.`,
            grad: 'from-sw-biru to-sw-navy',
            ikon: <CheckCircle2 className="size-7" />,
            tahap: 2,
        },
        selesai: {
            judul: 'Klaim selesai',
            teks:
                k.solusi_final === 'tukar'
                    ? 'Penukaran barang telah diproses.'
                    : `Dana ${rupiah(k.nominal_disetujui ?? 0)} telah dikembalikan.`,
            grad: 'from-emerald-500 to-emerald-700',
            ikon: <CheckCircle2 className="size-7" />,
            tahap: 3,
        },
        ditolak: {
            judul: 'Klaim ditolak',
            teks: 'Mohon baca alasan di bawah. Hubungi kami jika ada pertanyaan.',
            grad: 'from-sw-merah to-sw-merah-tua',
            ikon: <XCircle className="size-7" />,
            tahap: -1,
        },
    };
    const s = peta[k.status] ?? peta.diajukan;
    return (
        <div
            className={`hs-masuk relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-lg ${s.grad}`}
        >
            <div
                aria-hidden
                className="absolute -top-8 -right-8 size-32 rounded-full bg-white/15"
            />
            <div className="relative flex items-start gap-3.5">
                <span className="relative mt-0.5 flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
                    {k.status === 'diajukan' && (
                        <span
                            aria-hidden
                            className="hs-denyut absolute inset-0 rounded-2xl bg-white/40"
                        />
                    )}
                    <span className="relative">{s.ikon}</span>
                </span>
                <div>
                    <div className="text-xl font-extrabold tracking-tight">
                        {s.judul}
                    </div>
                    <div className="mt-0.5 text-sm text-white/90">{s.teks}</div>
                </div>
            </div>
            {s.tahap > 0 && (
                <ol className="relative mt-5 flex">
                    {TAHAP.map((t, i) => (
                        <li key={t} className="relative flex-1 last:flex-none">
                            <span
                                className={`block size-3 rounded-full ${i < s.tahap ? 'bg-white' : 'bg-white/30'}`}
                            />
                            {i < TAHAP.length - 1 && (
                                <span
                                    className={`absolute top-[5px] right-1 left-4 h-0.5 rounded-full ${i < s.tahap - 1 ? 'bg-white' : 'bg-white/25'}`}
                                />
                            )}
                            <span
                                className={`mt-1.5 block text-[10px] font-semibold ${i < s.tahap ? 'text-white' : 'text-white/60'}`}
                            >
                                {t}
                            </span>
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}

export default function Refund({
    pesanan,
    item,
    halangan,
    alasan,
    batas_jam,
    klaim,
}: Props) {
    const f = useForm({
        alasan: 'rusak',
        deskripsi: '',
        items: [] as { item_id: number; jumlah: number }[],
        solusi: 'refund',
        bank: '',
        rekening_nomor: '',
        rekening_nama: '',
        video: null as File | null,
        foto: [] as File[],
        setuju: false,
    });
    const err = (k: string) => (f.errors as Record<string, string>)[k];

    /* pratinjau foto, dilepas saat daftar berubah */
    const pratinjau = useMemo(
        () => f.data.foto.map((x) => URL.createObjectURL(x)),
        [f.data.foto],
    );
    useEffect(
        () => () => pratinjau.forEach((u) => URL.revokeObjectURL(u)),
        [pratinjau],
    );

    const pilih = (id: number, jml: number) => {
        const ada = f.data.items.some((x) => x.item_id === id);
        f.setData(
            'items',
            ada
                ? f.data.items.filter((x) => x.item_id !== id)
                : [...f.data.items, { item_id: id, jumlah: jml }],
        );
    };
    const ubahJumlah = (id: number, jumlah: number) =>
        f.setData(
            'items',
            f.data.items.map((x) => (x.item_id === id ? { ...x, jumlah } : x)),
        );
    const kirim = (e: FormEvent) => {
        e.preventDefault();
        f.post(`/pesanan-saya/${pesanan.nomor}/refund`, {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    // ---------- klaim sudah ada
    if (klaim) {
        return (
            <>
                <Head title={`Klaim ${klaim.nomor}`} />
                <GayaHias />
                <div className="mx-auto max-w-xl space-y-3 p-3 pb-10 md:py-8">
                    <FlashToko />
                    <StatusKlaim k={klaim} />
                    {klaim.status === 'ditolak' && klaim.catatan_admin && (
                        <Kartu kelas="border-sw-merah/30">
                            <div className="text-xs font-bold text-sw-merah">
                                Alasan penolakan
                            </div>
                            <p className="mt-1 text-sm">
                                {klaim.catatan_admin}
                            </p>
                        </Kartu>
                    )}
                    {klaim.status !== 'ditolak' && klaim.catatan_admin && (
                        <Kartu>
                            <div className="text-xs font-bold text-muted-foreground">
                                Catatan dari toko
                            </div>
                            <p className="mt-1 text-sm">
                                {klaim.catatan_admin}
                            </p>
                        </Kartu>
                    )}
                    {klaim.status === 'selesai' && klaim.referensi && (
                        <Kartu>
                            <div className="text-xs text-muted-foreground">
                                Referensi pengembalian
                            </div>
                            <div className="font-mono text-sm font-bold">
                                {klaim.referensi}
                            </div>
                        </Kartu>
                    )}
                    <Kartu>
                        <div className="flex items-center justify-between">
                            <h2 className="font-mono font-bold">
                                {klaim.nomor}
                            </h2>
                            <span className="text-xs text-muted-foreground">
                                {klaim.tanggal}
                            </span>
                        </div>
                        <div className="mt-2 text-sm">
                            <b>Alasan:</b> {klaim.alasan}
                        </div>
                        <p className="mt-1 text-sm whitespace-pre-line text-muted-foreground">
                            {klaim.deskripsi}
                        </p>
                        <ul className="mt-3 divide-y text-sm">
                            {klaim.item.map((i) => (
                                <li
                                    key={i.item_id}
                                    className="flex justify-between gap-3 py-2"
                                >
                                    <span>
                                        {i.nama}
                                        {i.varian ? ` · ${i.varian}` : ''}{' '}
                                        <span className="text-muted-foreground">
                                            x{i.jumlah}
                                        </span>
                                    </span>
                                    <span className="font-semibold">
                                        {rupiah(i.harga * i.jumlah)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-2 inline-block rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                            Diminta:{' '}
                            {klaim.solusi_diminta === 'refund'
                                ? 'pengembalian dana'
                                : 'tukar barang'}
                        </div>
                    </Kartu>
                    <Kartu>
                        <h2 className="mb-2 font-bold">
                            Bukti yang Anda kirim
                        </h2>
                        <video
                            controls
                            preload="metadata"
                            src={klaim.video}
                            className="w-full rounded-xl bg-black"
                        />
                        <div className="mt-3 grid grid-cols-3 gap-2">
                            {klaim.foto.map((u) => (
                                <a
                                    key={u}
                                    href={u}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="group overflow-hidden rounded-lg border"
                                >
                                    <img
                                        src={u}
                                        alt="Foto bukti"
                                        className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                </a>
                            ))}
                        </div>
                    </Kartu>
                    <Link
                        href={`/pesanan-saya/${pesanan.nomor}`}
                        className="block text-center text-sm font-bold text-sw-biru"
                    >
                        ← Kembali ke pesanan
                    </Link>
                </div>
            </>
        );
    }

    // ---------- tidak bisa mengajukan
    if (halangan) {
        return (
            <div className="mx-auto max-w-xl p-4 md:py-8">
                <Head title="Ajukan klaim" />
                <Pesan jenis="galat">{halangan}</Pesan>
                <Link
                    href={`/pesanan-saya/${pesanan.nomor}`}
                    className="block text-center text-sm font-bold text-sw-biru"
                >
                    ← Kembali ke pesanan
                </Link>
            </div>
        );
    }

    // ---------- form klaim
    const kurangFoto = Math.max(0, 2 - f.data.foto.length);

    return (
        <>
            <Head title="Ajukan klaim refund" />
            <GayaHias />
            <form
                onSubmit={kirim}
                className="mx-auto max-w-xl space-y-3 p-3 pb-12 md:py-8"
            >
                <FlashToko />

                <div className="relative overflow-hidden rounded-2xl border border-amber-500/40 bg-gradient-to-br from-amber-500/10 to-amber-500/[0.03] p-4">
                    <div className="flex items-center gap-2 font-bold text-amber-700 dark:text-amber-400">
                        <ShieldAlert className="size-5" /> Syarat klaim
                    </div>
                    <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                        {[
                            `Diajukan paling lambat ${batas_jam} jam setelah pesanan diterima, satu kali per pesanan.`,
                            'Wajib video unboxing tanpa dipotong: paket masih tersegel, label resi terlihat, sampai kondisi barang bermasalah.',
                            'Wajib minimal 2 foto detail (label resi, kemasan, label produk/kode warna, kerusakan).',
                            'Cat yang sudah dibuka atau dipakai tidak dapat diklaim, kecuali salah formula dari toko.',
                        ].map((t) => (
                            <li key={t} className="flex gap-2.5">
                                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-600">
                                    <Check className="size-2.5 [stroke-width:4]" />
                                </span>
                                {t}
                            </li>
                        ))}
                    </ul>
                    <Link
                        href="/halaman/pembatalan-dan-pengembalian"
                        className="mt-3 block text-sm font-bold text-sw-biru"
                    >
                        Baca kebijakan lengkap
                    </Link>
                </div>

                <Langkah
                    no={1}
                    judul="Barang yang bermasalah"
                    selesai={f.data.items.length > 0}
                >
                    <ul className="space-y-2">
                        {item.map((i) => {
                            const dipilih = f.data.items.find(
                                (x) => x.item_id === i.id,
                            );
                            return (
                                <li
                                    key={i.id}
                                    className={`rounded-xl border-2 p-3 transition duration-200 ${dipilih ? 'border-sw-biru bg-sw-biru/5 shadow-md shadow-sw-biru/10' : 'border-border hover:border-sw-biru/40'}`}
                                >
                                    <label className="flex cursor-pointer items-start gap-3">
                                        <input
                                            type="checkbox"
                                            className="peer sr-only"
                                            checked={!!dipilih}
                                            onChange={() =>
                                                pilih(i.id, i.jumlah)
                                            }
                                        />
                                        <span
                                            className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 transition peer-focus-visible:ring-4 peer-focus-visible:ring-sw-biru/20 ${dipilih ? 'border-sw-biru bg-sw-biru text-white' : 'border-muted-foreground/40'}`}
                                        >
                                            {dipilih && (
                                                <Check
                                                    key="c"
                                                    className="hs-pop size-3.5 [stroke-width:3.5]"
                                                />
                                            )}
                                        </span>
                                        <span className="flex-1 text-sm">
                                            <span className="font-semibold">
                                                {i.nama}
                                            </span>
                                            <br />
                                            <span className="text-xs text-muted-foreground">
                                                {i.varian} · dibeli {i.jumlah}
                                            </span>
                                        </span>
                                        <span className="text-sm font-bold">
                                            {rupiah(i.harga)}
                                        </span>
                                    </label>
                                    {dipilih && i.jumlah > 1 && (
                                        <div className="hs-masuk mt-2.5 flex items-center justify-between gap-2 border-t border-dashed pt-2.5 pl-8 text-sm">
                                            <span className="text-muted-foreground">
                                                Jumlah bermasalah
                                            </span>
                                            <span className="flex items-center rounded-full border bg-card">
                                                <button
                                                    type="button"
                                                    aria-label="Kurangi"
                                                    disabled={
                                                        dipilih.jumlah <= 1
                                                    }
                                                    onClick={() =>
                                                        ubahJumlah(
                                                            i.id,
                                                            dipilih.jumlah - 1,
                                                        )
                                                    }
                                                    className="rounded-full p-2 transition active:scale-75 disabled:opacity-30"
                                                >
                                                    <Minus className="size-3.5" />
                                                </button>
                                                <span
                                                    key={dipilih.jumlah}
                                                    className="hs-pop w-7 text-center font-bold"
                                                >
                                                    {dipilih.jumlah}
                                                </span>
                                                <button
                                                    type="button"
                                                    aria-label="Tambah"
                                                    disabled={
                                                        dipilih.jumlah >=
                                                        i.jumlah
                                                    }
                                                    onClick={() =>
                                                        ubahJumlah(
                                                            i.id,
                                                            dipilih.jumlah + 1,
                                                        )
                                                    }
                                                    className="rounded-full p-2 transition active:scale-75 disabled:opacity-30"
                                                >
                                                    <Plus className="size-3.5" />
                                                </button>
                                            </span>
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                    {(err('items') ?? err('items.0.item_id')) && (
                        <p className="mt-2 text-xs text-sw-merah">
                            {err('items') ?? 'Pilih minimal satu barang.'}
                        </p>
                    )}
                </Langkah>

                <Langkah
                    no={2}
                    judul="Alasan"
                    selesai={f.data.deskripsi.trim().length >= 20}
                    kelas="space-y-4"
                >
                    <Bidang
                        id="alasan"
                        label="Jenis masalah"
                        error={err('alasan')}
                    >
                        <select
                            id="alasan"
                            value={f.data.alasan}
                            onChange={(e) =>
                                f.setData('alasan', e.target.value)
                            }
                            className={inputArea}
                        >
                            {Object.entries(alasan).map(([k, v]) => (
                                <option key={k} value={k}>
                                    {v}
                                </option>
                            ))}
                        </select>
                    </Bidang>
                    <Bidang
                        id="deskripsi"
                        label="Jelaskan masalahnya (minimal 20 karakter)"
                        error={err('deskripsi')}
                    >
                        <textarea
                            id="deskripsi"
                            rows={4}
                            maxLength={1000}
                            value={f.data.deskripsi}
                            onChange={(e) =>
                                f.setData('deskripsi', e.target.value)
                            }
                            className={inputArea}
                            placeholder="Contoh: kaleng bocor di bagian bawah, cat merembes ke kardus saat dibuka."
                        />
                        <div className="mt-1 text-right text-[11px] text-muted-foreground">
                            {f.data.deskripsi.length}/1000
                        </div>
                    </Bidang>
                </Langkah>

                <Langkah
                    no={3}
                    judul="Bukti"
                    selesai={!!f.data.video && f.data.foto.length >= 2}
                    kelas="space-y-4"
                >
                    <div>
                        <div className="mb-1.5 text-sm font-semibold">
                            Video unboxing{' '}
                            <span className="font-normal text-muted-foreground">
                                (MP4/MOV/WebM, maks. 50 MB)
                            </span>
                        </div>
                        <label
                            className={`group flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed p-4 transition duration-200 hover:-translate-y-0.5 hover:border-sw-biru hover:bg-sw-biru/5 ${f.data.video ? 'border-emerald-500/60 bg-emerald-500/5' : ''}`}
                        >
                            <span
                                className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition duration-300 group-hover:-rotate-6 ${f.data.video ? 'bg-emerald-500 text-white' : 'bg-sw-biru/10 text-sw-biru'}`}
                            >
                                {f.data.video ? (
                                    <Check className="size-5 [stroke-width:3]" />
                                ) : (
                                    <FileVideo className="size-5" />
                                )}
                            </span>
                            <span className="min-w-0 flex-1 text-sm">
                                {f.data.video ? (
                                    <>
                                        <span className="block truncate font-semibold">
                                            {f.data.video.name}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {mb(f.data.video.size)} · ketuk
                                            untuk mengganti
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <span className="block font-semibold">
                                            Pilih video unboxing
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            Rekam tanpa dipotong
                                        </span>
                                    </>
                                )}
                            </span>
                            <input
                                type="file"
                                accept="video/mp4,video/quicktime,video/webm"
                                className="hidden"
                                onChange={(e) =>
                                    f.setData(
                                        'video',
                                        e.target.files?.[0] ?? null,
                                    )
                                }
                            />
                        </label>
                        {err('video') && (
                            <p className="mt-1 text-xs text-sw-merah">
                                {err('video')}
                            </p>
                        )}
                    </div>

                    <div>
                        <div className="mb-1.5 flex items-center justify-between text-sm font-semibold">
                            <span>
                                Foto detail{' '}
                                <span className="font-normal text-muted-foreground">
                                    (2-6 foto, maks. 4 MB)
                                </span>
                            </span>
                            {kurangFoto > 0 && (
                                <span className="text-xs font-semibold text-amber-600">
                                    Kurang {kurangFoto} lagi
                                </span>
                            )}
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {pratinjau.map((u, i) => (
                                <div
                                    key={u}
                                    className="hs-pop group relative aspect-square overflow-hidden rounded-xl border"
                                >
                                    <img
                                        src={u}
                                        alt={f.data.foto[i]?.name ?? 'Foto'}
                                        className="size-full object-cover"
                                    />
                                    <span className="absolute inset-x-0 bottom-0 bg-black/55 px-1.5 py-0.5 text-[10px] text-white">
                                        {f.data.foto[i]
                                            ? mb(f.data.foto[i].size)
                                            : ''}
                                    </span>
                                    <button
                                        type="button"
                                        aria-label="Hapus foto"
                                        onClick={() =>
                                            f.setData(
                                                'foto',
                                                f.data.foto.filter(
                                                    (_, n) => n !== i,
                                                ),
                                            )
                                        }
                                        className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-sw-merah active:scale-90"
                                    >
                                        <X className="size-3.5" />
                                    </button>
                                </div>
                            ))}
                            {f.data.foto.length < 6 && (
                                <label className="group flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed text-sw-biru transition duration-200 hover:-translate-y-0.5 hover:border-sw-biru hover:bg-sw-biru/5">
                                    <ImagePlus className="size-6 transition-transform duration-300 group-hover:scale-110" />
                                    <span className="text-[11px] font-bold">
                                        {f.data.foto.length}/6
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        multiple
                                        className="hidden"
                                        onChange={(e) => {
                                            f.setData(
                                                'foto',
                                                [
                                                    ...f.data.foto,
                                                    ...Array.from(
                                                        e.target.files ?? [],
                                                    ),
                                                ].slice(0, 6),
                                            );
                                            e.target.value = '';
                                        }}
                                    />
                                </label>
                            )}
                        </div>
                        {(err('foto') ?? err('foto.0')) && (
                            <p className="mt-1 text-xs text-sw-merah">
                                {err('foto') ?? err('foto.0')}
                            </p>
                        )}
                    </div>
                </Langkah>

                <Langkah
                    no={4}
                    judul="Yang Anda inginkan"
                    selesai
                    kelas="space-y-3"
                >
                    <div className="grid grid-cols-2 gap-2">
                        {(
                            [
                                ['refund', 'Pengembalian dana', Banknote],
                                ['tukar', 'Tukar barang yang sama', RefreshCw],
                            ] as const
                        ).map(([k, l, Ikon]) => (
                            <label
                                key={k}
                                className={`relative flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 p-3.5 text-center text-sm font-semibold transition duration-200 active:scale-95 ${f.data.solusi === k ? 'border-sw-biru bg-sw-biru/5 shadow-md shadow-sw-biru/10' : 'border-border hover:border-sw-biru/40'}`}
                            >
                                <input
                                    type="radio"
                                    name="solusi"
                                    className="sr-only"
                                    checked={f.data.solusi === k}
                                    onChange={() => f.setData('solusi', k)}
                                />
                                {f.data.solusi === k && (
                                    <span
                                        key="c"
                                        className="hs-pop absolute top-2 right-2 flex size-4 items-center justify-center rounded-full bg-sw-biru text-white"
                                    >
                                        <Check className="size-2.5 [stroke-width:4]" />
                                    </span>
                                )}
                                <span
                                    className={`flex size-10 items-center justify-center rounded-xl transition ${f.data.solusi === k ? 'bg-sw-biru text-white' : 'bg-muted text-muted-foreground'}`}
                                >
                                    <Ikon className="size-5" />
                                </span>
                                {l}
                            </label>
                        ))}
                    </div>
                    {f.data.solusi === 'refund' && (
                        <div className="hs-masuk space-y-3 rounded-xl bg-muted/50 p-3">
                            <p className="text-xs text-muted-foreground">
                                Dana dikembalikan ke rekening atau e-wallet atas
                                nama Anda. Data disimpan terenkripsi.
                            </p>
                            <Bidang
                                id="bank"
                                label="Bank / e-wallet"
                                error={err('bank')}
                            >
                                <Masukan
                                    id="bank"
                                    placeholder="Mis. BCA, BRI, DANA"
                                    value={f.data.bank}
                                    onChange={(e) =>
                                        f.setData('bank', e.target.value)
                                    }
                                />
                            </Bidang>
                            <Bidang
                                id="rekening_nomor"
                                label="Nomor rekening / e-wallet"
                                error={err('rekening_nomor')}
                            >
                                <Masukan
                                    id="rekening_nomor"
                                    inputMode="numeric"
                                    value={f.data.rekening_nomor}
                                    onChange={(e) =>
                                        f.setData(
                                            'rekening_nomor',
                                            e.target.value,
                                        )
                                    }
                                />
                            </Bidang>
                            <Bidang
                                id="rekening_nama"
                                label="Atas nama"
                                error={err('rekening_nama')}
                            >
                                <Masukan
                                    id="rekening_nama"
                                    value={f.data.rekening_nama}
                                    onChange={(e) =>
                                        f.setData(
                                            'rekening_nama',
                                            e.target.value,
                                        )
                                    }
                                />
                            </Bidang>
                        </div>
                    )}
                </Langkah>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl p-2 text-sm">
                    <input
                        type="checkbox"
                        className="peer sr-only"
                        checked={f.data.setuju}
                        onChange={(e) => f.setData('setuju', e.target.checked)}
                    />
                    <span
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 transition peer-focus-visible:ring-4 peer-focus-visible:ring-sw-biru/20 ${f.data.setuju ? 'border-sw-merah bg-sw-merah text-white' : 'border-muted-foreground/40'}`}
                    >
                        {f.data.setuju && (
                            <Check
                                key="s"
                                className="hs-pop size-3.5 [stroke-width:3.5]"
                            />
                        )}
                    </span>
                    <span>
                        Saya menyatakan data dan bukti yang saya kirim benar,
                        dan video unboxing direkam tanpa dipotong atau
                        disunting.
                    </span>
                </label>
                {err('setuju') && (
                    <p className="text-xs text-sw-merah">
                        Centang pernyataan di atas untuk melanjutkan.
                    </p>
                )}

                {f.progress && (
                    <div>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                            <div
                                className="h-full bg-gradient-to-r from-sw-merah to-sw-biru transition-all"
                                style={{
                                    width: `${f.progress.percentage ?? 0}%`,
                                }}
                            />
                        </div>
                        <div className="mt-1 text-right text-xs font-semibold text-muted-foreground tabular-nums">
                            {Math.round(f.progress.percentage ?? 0)}%
                        </div>
                    </div>
                )}
                <TombolAuth loading={f.processing}>
                    {f.processing ? 'Mengunggah bukti...' : 'Kirim klaim'}
                </TombolAuth>
            </form>
        </>
    );
}

Refund.layout = (page: ReactNode) => (
    <StoreLayout
        header="judul"
        judul="Klaim refund"
        kembali="/pesanan-saya"
        nav={false}
    >
        {page}
    </StoreLayout>
);
