import { Head, Link, router } from '@inertiajs/react';
import {
    Check,
    Loader2,
    MapPin,
    MessageSquareText,
    Package,
    Store,
    Tag,
    Truck,
    Wallet,
    X,
} from 'lucide-react';
import {
    PropsWithChildren,
    ReactNode,
    useEffect,
    useMemo,
    useState,
} from 'react';
import FlashToko from '@/components/toko/flash';
import { GayaHias, Panel, TepiStruk, useAngka } from '@/components/toko/hias';
import { rupiah } from '@/lib/format';
import { ambilJson } from '@/lib/http';
import { hapusItems, useKeranjang } from '@/lib/keranjang';
import StoreLayout from '@/layouts/store-layout';

type AlamatRow = {
    id: number;
    label: string | null;
    nama_penerima: string;
    telepon: string;
    alamat: string;
    kota_id_ro: number;
    utama: boolean;
};
type Channel = {
    code: string;
    name: string;
    group: string;
    icon: string | null;
    fee_flat: number;
    fee_persen: number;
    min: number;
    max: number;
};
type Info = {
    id: number;
    produk: string;
    gambar: string | null;
    varian: string;
    harga: number;
    tersedia: number;
    aktif: boolean;
};
type OpsiEks = {
    kode: string;
    nama: string;
    layanan: string;
    deskripsi: string;
    tarif: number;
    etd: string;
};
type Opsi = {
    berat: number;
    subtotal: number;
    ekspedisi: OpsiEks[];
    ekspedisi_galat: string | null;
    kurir_toko: {
        tersedia: boolean;
        tarif: number;
        estimasi: string | null;
        zona: string | null;
    } | null;
    ambil_di_toko: { tersedia: boolean; alamat: string } | null;
};
type Pilihan =
    | { jenis: 'ekspedisi'; kode: string; layanan: string }
    | { jenis: 'kurir_toko' }
    | { jenis: 'ambil_di_toko' }
    | null;
type Props = {
    alamat: AlamatRow[];
    channels: Channel[];
    galat_bayar: string | null;
    sandbox: boolean;
    pengiriman: {
        ekspedisi: boolean;
        kurir_toko: boolean;
        ambil_di_toko: boolean;
        alamat_toko: string;
    };
};

/* ---------- potongan UI ---------- */

function Tahap({ langkah }: { langkah: { label: string; ok: boolean }[] }) {
    const kini = langkah.findIndex((l) => !l.ok);
    return (
        <ol className="flex items-start rounded-2xl border bg-card px-4 py-3.5 shadow-sm">
            {langkah.map((l, i) => {
                const sekarang = i === kini;
                return (
                    <li
                        key={l.label}
                        className="relative flex-1 last:flex-none"
                    >
                        <span className="relative block size-7">
                            {sekarang && (
                                <span className="hs-denyut absolute inset-0 rounded-full bg-sw-biru" />
                            )}
                            <span
                                className={`relative flex size-full items-center justify-center rounded-full text-xs font-extrabold transition-colors duration-500 ${
                                    l.ok
                                        ? 'bg-emerald-500 text-white'
                                        : sekarang
                                          ? 'bg-gradient-to-br from-sw-biru to-sw-navy text-white'
                                          : 'bg-muted text-muted-foreground'
                                }`}
                            >
                                {l.ok ? (
                                    <Check
                                        key="ok"
                                        className="hs-pop size-3.5 [stroke-width:3.5]"
                                    />
                                ) : (
                                    i + 1
                                )}
                            </span>
                        </span>
                        {i < langkah.length - 1 && (
                            <span className="absolute top-3 right-2 left-9 h-0.5 overflow-hidden rounded-full bg-muted">
                                <span
                                    className={`block size-full origin-left bg-emerald-500 transition-transform duration-700 ${l.ok ? 'scale-x-100' : 'scale-x-0'}`}
                                />
                            </span>
                        )}
                        <span
                            className={`mt-1.5 block text-[11px] font-bold ${l.ok || sekarang ? 'text-foreground' : 'text-muted-foreground'}`}
                        >
                            {l.label}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

function Pilih({
    aktif,
    onClick,
    disabled = false,
    children,
}: PropsWithChildren<{
    aktif: boolean;
    onClick: () => void;
    disabled?: boolean;
}>) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-pressed={aktif}
            className={`relative flex w-full items-center gap-3 overflow-hidden rounded-xl border-2 p-3 text-left transition duration-200 active:scale-[0.985] disabled:opacity-50 ${
                aktif
                    ? 'border-sw-biru bg-sw-biru/5 shadow-md shadow-sw-biru/10'
                    : 'border-border bg-card hover:border-sw-biru/40'
            }`}
        >
            <span
                aria-hidden
                className={`absolute inset-y-0 left-0 w-1 origin-top bg-gradient-to-b from-sw-merah to-sw-biru transition-transform duration-300 ${aktif ? 'scale-y-100' : 'scale-y-0'}`}
            />
            <span
                className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition ${aktif ? 'border-sw-biru bg-sw-biru text-white' : 'border-muted-foreground/40'}`}
            >
                {aktif && (
                    <Check key="c" className="hs-pop size-3 [stroke-width:3]" />
                )}
            </span>
            <span className="min-w-0 flex-1">{children}</span>
        </button>
    );
}

function Kanal({
    c,
    aktif,
    onClick,
}: {
    c: Channel;
    aktif: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={aktif}
            className={`relative flex min-h-[5.5rem] flex-col items-center justify-center gap-1.5 rounded-xl border-2 p-2.5 text-center transition duration-200 active:scale-95 ${
                aktif
                    ? 'border-sw-biru bg-sw-biru/5 shadow-md shadow-sw-biru/10'
                    : 'border-border bg-card hover:-translate-y-0.5 hover:border-sw-biru/40'
            }`}
        >
            {aktif && (
                <span
                    key="c"
                    className="hs-pop absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-sw-biru text-white"
                >
                    <Check className="size-2.5 [stroke-width:4]" />
                </span>
            )}
            {c.icon ? (
                <img
                    src={c.icon}
                    alt=""
                    className="h-6 w-auto max-w-14 object-contain"
                />
            ) : (
                <Wallet className="size-5 text-sw-biru" />
            )}
            <span className="text-xs leading-tight font-semibold">
                {c.name}
            </span>
            {(c.fee_flat > 0 || c.fee_persen > 0) && (
                <span className="text-[10px] text-muted-foreground">
                    + biaya layanan
                </span>
            )}
        </button>
    );
}

/* ---------- halaman ---------- */

export default function Checkout({
    alamat,
    channels,
    galat_bayar,
    sandbox,
    pengiriman,
}: Props) {
    const { items } = useKeranjang();
    const [siap, setSiap] = useState(false);
    useEffect(() => {
        setSiap(true);
    }, []);

    const dipilih = useMemo(() => items.filter((i) => i.pilih), [items]);
    const kunciItem = dipilih
        .map((i) => `${i.varian_id}:${i.jumlah}`)
        .join(',');

    // ---- info barang (nama, gambar, harga)
    const [info, setInfo] = useState<Record<string, Info> | null>(null);
    useEffect(() => {
        const ids = dipilih
            .map((i) => i.varian_id)
            .sort((a, b) => a - b)
            .join(',');
        if (!ids) {
            setInfo({});
            return;
        }
        const ac = new AbortController();
        void ambilJson<{ items: Record<string, Info> | Info[] }>(
            `/keranjang/detail?ids=${ids}`,
            ac.signal,
        ).then((r) => {
            if (!ac.signal.aborted)
                setInfo(
                    r.ok && r.data && !Array.isArray(r.data.items)
                        ? r.data.items
                        : {},
                );
        });
        return () => ac.abort();
    }, [dipilih]);

    const baris = dipilih.map((it) => ({
        it,
        d: info?.[String(it.varian_id)],
    }));
    const tidakValid = baris.some(
        (b) => !b.d || !b.d.aktif || b.d.tersedia < b.it.jumlah,
    );
    const subtotal = baris.reduce(
        (a, b) => a + (b.d ? b.d.harga * b.it.jumlah : 0),
        0,
    );

    // ---- alamat
    const [alamatId, setAlamatId] = useState<number | null>(
        alamat.find((a) => a.utama)?.id ?? alamat[0]?.id ?? null,
    );
    const [ganti, setGanti] = useState(false);
    const aktifAlamat = alamat.find((a) => a.id === alamatId) ?? null;

    // ---- pengiriman
    const [opsi, setOpsi] = useState<Opsi | null>(null);
    const [memuatOpsi, setMemuatOpsi] = useState(false);
    const [galatOpsi, setGalatOpsi] = useState<string | null>(null);
    const [pilihan, setPilihan] = useState<Pilihan>(null);

    useEffect(() => {
        if (!alamatId || !kunciItem) {
            setOpsi(null);
            return;
        }
        const ac = new AbortController();
        setMemuatOpsi(true);
        setGalatOpsi(null);
        setPilihan(null);
        void ambilJson<Opsi & { galat?: string }>(
            `/checkout/ongkir?alamat_id=${alamatId}&items=${kunciItem}`,
            ac.signal,
        ).then((r) => {
            if (ac.signal.aborted) return;
            setMemuatOpsi(false);
            if (r.ok && r.data) setOpsi(r.data);
            else {
                setOpsi(null);
                setGalatOpsi(r.data?.galat ?? 'Gagal memuat opsi pengiriman.');
            }
        });
        return () => ac.abort();
    }, [alamatId, kunciItem]);

    const ongkir = (() => {
        const p = pilihan;
        if (!p || !opsi) return 0;
        if (p.jenis === 'ekspedisi')
            return (
                opsi.ekspedisi.find(
                    (e) => e.kode === p.kode && e.layanan === p.layanan,
                )?.tarif ?? 0
            );
        if (p.jenis === 'kurir_toko') return opsi.kurir_toko?.tarif ?? 0;
        return 0;
    })();

    // ---- voucher
    const [kode, setKode] = useState('');
    const [kodeAktif, setKodeAktif] = useState<string | null>(null);
    const [diskon, setDiskon] = useState(0);
    const [infoVoucher, setInfoVoucher] = useState<string | null>(null);
    const [galatVoucher, setGalatVoucher] = useState<string | null>(null);

    useEffect(() => {
        if (!kodeAktif || !kunciItem) {
            setDiskon(0);
            return;
        }
        const ac = new AbortController();
        void ambilJson<{ valid: boolean; diskon: number; pesan: string }>(
            `/checkout/voucher?kode=${encodeURIComponent(kodeAktif)}&items=${kunciItem}&ongkir=${ongkir}`,
            ac.signal,
        ).then((r) => {
            if (ac.signal.aborted) return;
            if (r.ok && r.data?.valid) {
                setDiskon(r.data.diskon);
                setInfoVoucher(r.data.pesan);
                setGalatVoucher(null);
            } else {
                setDiskon(0);
                setKodeAktif(null);
                setInfoVoucher(null);
                setGalatVoucher(
                    r.data?.pesan ?? 'Voucher tidak dapat dipakai.',
                );
            }
        });
        return () => ac.abort();
    }, [kodeAktif, kunciItem, ongkir]);

    // ---- pembayaran
    const [bayar, setBayar] = useState<string | null>(null);
    const [catatan, setCatatan] = useState('');
    const [kirim, setKirim] = useState(false);

    const grup = useMemo(() => {
        const m = new Map<string, Channel[]>();
        channels.forEach((c) => m.set(c.group, [...(m.get(c.group) ?? []), c]));
        return Array.from(m);
    }, [channels]);

    const tagihan = Math.max(0, subtotal + ongkir - diskon);
    const ch = channels.find((c) => c.code === bayar) ?? null;
    const biayaEst = ch
        ? Math.round(ch.fee_flat + (ch.fee_persen / 100) * tagihan)
        : 0;
    const kurang = ch && tagihan < ch.min ? ch.min : null;
    const lebih = ch && ch.max > 0 && tagihan > ch.max ? ch.max : null;
    const siapKirim =
        !!alamatId &&
        !!pilihan &&
        !!bayar &&
        baris.length > 0 &&
        !tidakValid &&
        !kurang &&
        !lebih &&
        !kirim;
    const totalTampil = useAngka(tagihan + biayaEst);

    const petunjuk = !alamatId
        ? 'Pilih alamat pengiriman'
        : info && tidakValid
          ? 'Periksa stok di keranjang'
          : !pilihan
            ? 'Pilih cara pengiriman'
            : !bayar
              ? 'Pilih metode pembayaran'
              : kurang
                ? `Minimal ${rupiah(kurang)} untuk metode ini`
                : lebih
                  ? `Maksimal ${rupiah(lebih)} untuk metode ini`
                  : null;

    const buat = () => {
        if (!siapKirim || !pilihan || !alamatId || !bayar) return;
        const ids = dipilih.map((i) => i.varian_id);
        setKirim(true);
        router.post(
            '/checkout',
            {
                alamat_id: alamatId,
                items: dipilih.map((i) => ({
                    varian_id: i.varian_id,
                    jumlah: i.jumlah,
                })),
                metode_kirim: pilihan.jenis,
                ekspedisi_kode:
                    pilihan.jenis === 'ekspedisi' ? pilihan.kode : null,
                layanan: pilihan.jenis === 'ekspedisi' ? pilihan.layanan : null,
                voucher_kode: kodeAktif,
                metode_bayar: bayar,
                catatan: catatan.trim() || null,
            },
            {
                onSuccess: (page) => {
                    if (page.component === 'toko/pesanan-detail')
                        hapusItems(ids);
                },
                onFinish: () => setKirim(false),
            },
        );
    };

    if (!siap) {
        return (
            <div className="mx-auto max-w-xl space-y-3 p-3">
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        className="h-28 animate-pulse rounded-2xl bg-muted"
                    />
                ))}
            </div>
        );
    }

    if (dipilih.length === 0) {
        return (
            <div className="flex flex-col items-center px-6 py-24 text-center">
                <GayaHias />
                <span className="hs-goyang flex size-24 items-center justify-center rounded-3xl bg-gradient-to-br from-sw-biru/15 to-sw-merah/15">
                    <Package className="size-11 text-sw-biru" />
                </span>
                <div className="mt-5 text-lg font-extrabold tracking-tight">
                    Belum ada barang dipilih
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                    Pilih barang di keranjang untuk melanjutkan.
                </p>
                <Link
                    href="/keranjang"
                    className="mt-5 rounded-full bg-gradient-to-r from-sw-merah to-sw-merah-tua px-8 py-3 text-sm font-bold text-white shadow-lg shadow-sw-merah/25 transition active:scale-95"
                >
                    Ke keranjang
                </Link>
            </div>
        );
    }

    const adaPengiriman =
        opsi &&
        (opsi.ekspedisi.length > 0 ||
            opsi.kurir_toko?.tersedia ||
            opsi.ambil_di_toko?.tersedia);
    const eksPerKurir = opsi
        ? Array.from(new Set(opsi.ekspedisi.map((e) => e.kode)))
        : [];
    const bayarOk = !!bayar && !kurang && !lebih;

    return (
        <>
            <Head title="Checkout" />
            <GayaHias />
            <div className="mx-auto max-w-xl space-y-3 p-3 pb-36 md:py-8">
                <FlashToko />
                {sandbox && (
                    <div className="rounded-xl bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400">
                        <b>Mode uji pembayaran (sandbox).</b> Tidak ada uang
                        sungguhan yang berpindah.
                    </div>
                )}

                <Tahap
                    langkah={[
                        { label: 'Alamat', ok: !!alamatId },
                        { label: 'Pengiriman', ok: !!pilihan },
                        { label: 'Pembayaran', ok: bayarOk },
                    ]}
                />

                {/* Alamat */}
                <Panel
                    ikon={MapPin}
                    judul="Alamat pengiriman"
                    warna="from-sw-merah to-sw-merah-tua"
                    selesai={!!alamatId}
                >
                    {alamat.length === 0 ? (
                        <Link
                            href="/akun/alamat?baru=1&kembali=/checkout"
                            className="flex h-12 items-center justify-center rounded-full border-2 border-dashed border-sw-biru text-sm font-bold text-sw-biru transition hover:bg-sw-biru/5 active:scale-[0.98]"
                        >
                            + Tambah alamat
                        </Link>
                    ) : (
                        <>
                            {!ganti && aktifAlamat && (
                                <div className="flex items-start gap-3 rounded-xl bg-muted/50 p-3">
                                    <div className="min-w-0 flex-1 text-sm">
                                        <div className="font-semibold">
                                            {aktifAlamat.nama_penerima}{' '}
                                            <span className="font-normal text-muted-foreground">
                                                · {aktifAlamat.telepon}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-muted-foreground">
                                            {aktifAlamat.alamat}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setGanti(true)}
                                        className="shrink-0 rounded-full bg-sw-biru/10 px-3 py-1 text-xs font-bold text-sw-biru transition hover:bg-sw-biru hover:text-white"
                                    >
                                        Ganti
                                    </button>
                                </div>
                            )}
                            {ganti && (
                                <div className="space-y-2">
                                    {alamat.map((a) => (
                                        <Pilih
                                            key={a.id}
                                            aktif={a.id === alamatId}
                                            onClick={() => {
                                                setAlamatId(a.id);
                                                setGanti(false);
                                            }}
                                        >
                                            <div className="text-sm font-semibold">
                                                {a.label ?? 'Alamat'} ·{' '}
                                                {a.nama_penerima}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {a.alamat}
                                            </div>
                                        </Pilih>
                                    ))}
                                    <Link
                                        href="/akun/alamat?baru=1&kembali=/checkout"
                                        className="block pt-1 text-center text-sm font-bold text-sw-biru"
                                    >
                                        + Tambah alamat baru
                                    </Link>
                                </div>
                            )}
                        </>
                    )}
                </Panel>

                {/* Barang */}
                <Panel
                    ikon={Package}
                    judul="Barang pesanan"
                    selesai={!!info && !tidakValid && baris.length > 0}
                    kanan={
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                            {baris.length} item
                        </span>
                    }
                >
                    <ul className="divide-y">
                        {baris.map(({ it, d }) => (
                            <li
                                key={it.varian_id}
                                className="flex gap-3 py-2.5 first:pt-0 last:pb-0"
                            >
                                <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                                    {d?.gambar && (
                                        <img
                                            src={d.gambar}
                                            alt=""
                                            className="size-full object-cover"
                                        />
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="line-clamp-2 text-sm font-medium">
                                        {d?.produk ?? 'Memuat...'}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {d?.varian}
                                    </div>
                                    {d && d.tersedia < it.jumlah && (
                                        <div className="text-xs font-semibold text-sw-merah">
                                            Stok tersisa {d.tersedia}. Ubah
                                            jumlah di keranjang.
                                        </div>
                                    )}
                                    <div className="mt-1 flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            x{it.jumlah}
                                        </span>
                                        <span className="font-bold text-sw-merah">
                                            {rupiah(
                                                (d?.harga ?? 0) * it.jumlah,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                    {tidakValid && info && (
                        <Link
                            href="/keranjang"
                            className="mt-3 block text-center text-sm font-bold text-sw-biru"
                        >
                            Periksa keranjang
                        </Link>
                    )}
                </Panel>

                {/* Pengiriman */}
                <Panel ikon={Truck} judul="Pengiriman" selesai={!!pilihan}>
                    {!alamatId && (
                        <p className="text-sm text-muted-foreground">
                            Pilih alamat terlebih dahulu.
                        </p>
                    )}
                    {memuatOpsi && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Loader2 className="size-4 animate-spin" />{' '}
                            Menghitung ongkir...
                        </div>
                    )}
                    {galatOpsi && (
                        <p className="rounded-xl bg-sw-merah/10 p-3 text-sm text-sw-merah">
                            {galatOpsi}
                        </p>
                    )}

                    {opsi && !memuatOpsi && (
                        <div className="space-y-3">
                            {opsi.ambil_di_toko?.tersedia && (
                                <Pilih
                                    aktif={pilihan?.jenis === 'ambil_di_toko'}
                                    onClick={() =>
                                        setPilihan({ jenis: 'ambil_di_toko' })
                                    }
                                >
                                    <div className="flex items-center justify-between text-sm font-semibold">
                                        <span className="flex items-center gap-1.5">
                                            <Store className="size-4" /> Ambil
                                            di toko
                                        </span>
                                        <span className="text-emerald-600">
                                            Gratis
                                        </span>
                                    </div>
                                    {opsi.ambil_di_toko.alamat && (
                                        <div className="text-xs text-muted-foreground">
                                            {opsi.ambil_di_toko.alamat}
                                        </div>
                                    )}
                                </Pilih>
                            )}
                            {opsi.kurir_toko && (
                                <Pilih
                                    aktif={pilihan?.jenis === 'kurir_toko'}
                                    disabled={!opsi.kurir_toko.tersedia}
                                    onClick={() =>
                                        setPilihan({ jenis: 'kurir_toko' })
                                    }
                                >
                                    <div className="flex items-center justify-between text-sm font-semibold">
                                        <span>Kurir toko</span>
                                        <span>
                                            {opsi.kurir_toko.tersedia
                                                ? opsi.kurir_toko.tarif === 0
                                                    ? 'Gratis'
                                                    : rupiah(
                                                          opsi.kurir_toko.tarif,
                                                      )
                                                : '-'}
                                        </span>
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {opsi.kurir_toko.tersedia
                                            ? `${opsi.kurir_toko.zona ?? ''}${opsi.kurir_toko.estimasi ? ` · ${opsi.kurir_toko.estimasi}` : ''}`
                                            : 'Belum menjangkau alamat ini'}
                                    </div>
                                </Pilih>
                            )}
                            {eksPerKurir.map((kd) => (
                                <div key={kd} className="space-y-2">
                                    <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                                        <span className="h-px w-3 bg-border" />
                                        {
                                            opsi.ekspedisi.find(
                                                (e) => e.kode === kd,
                                            )?.nama
                                        }
                                        <span className="h-px flex-1 bg-border" />
                                    </div>
                                    {opsi.ekspedisi
                                        .filter((e) => e.kode === kd)
                                        .map((e) => (
                                            <Pilih
                                                key={e.kode + e.layanan}
                                                aktif={
                                                    pilihan?.jenis ===
                                                        'ekspedisi' &&
                                                    pilihan.kode === e.kode &&
                                                    pilihan.layanan ===
                                                        e.layanan
                                                }
                                                onClick={() =>
                                                    setPilihan({
                                                        jenis: 'ekspedisi',
                                                        kode: e.kode,
                                                        layanan: e.layanan,
                                                    })
                                                }
                                            >
                                                <div className="flex items-center justify-between text-sm font-semibold">
                                                    <span>{e.layanan}</span>
                                                    <span>
                                                        {rupiah(e.tarif)}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {e.deskripsi}
                                                    {e.etd
                                                        ? ` · est. ${e.etd}`
                                                        : ''}
                                                </div>
                                            </Pilih>
                                        ))}
                                </div>
                            ))}
                            {opsi.ekspedisi_galat && pengiriman.ekspedisi && (
                                <p className="rounded-xl bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400">
                                    Ekspedisi: {opsi.ekspedisi_galat}
                                </p>
                            )}
                            {!adaPengiriman && (
                                <p className="text-sm text-muted-foreground">
                                    Belum ada layanan pengiriman untuk alamat
                                    ini.
                                </p>
                            )}
                        </div>
                    )}
                </Panel>

                {/* Voucher */}
                <Panel
                    ikon={Tag}
                    judul="Voucher"
                    warna="from-sw-merah to-sw-merah-tua"
                    selesai={!!kodeAktif && !!infoVoucher}
                >
                    {kodeAktif && diskon >= 0 && infoVoucher ? (
                        <div className="hs-masuk relative flex items-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-emerald-500/50 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-400">
                            <Check className="size-4 shrink-0" />
                            <span className="flex-1">
                                <b className="font-mono">{kodeAktif}</b> ·{' '}
                                {infoVoucher} Hemat {rupiah(diskon)}
                            </span>
                            <button
                                onClick={() => {
                                    setKodeAktif(null);
                                    setInfoVoucher(null);
                                    setDiskon(0);
                                    setKode('');
                                }}
                                aria-label="Lepas voucher"
                                className="rounded-full p-1 transition hover:bg-emerald-500/20"
                            >
                                <X className="size-4" />
                            </button>
                        </div>
                    ) : (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                if (kode.trim()) {
                                    setGalatVoucher(null);
                                    setKodeAktif(kode.trim().toUpperCase());
                                }
                            }}
                            className="flex gap-2"
                        >
                            <input
                                value={kode}
                                onChange={(e) =>
                                    setKode(e.target.value.toUpperCase())
                                }
                                placeholder="Masukkan kode voucher"
                                className="h-11 min-w-0 flex-1 rounded-xl border-2 border-dashed border-input bg-background px-4 font-mono text-sm tracking-wider uppercase transition outline-none focus:border-sw-biru focus:ring-4 focus:ring-sw-biru/15"
                            />
                            <button className="h-11 rounded-xl bg-gradient-to-r from-sw-biru to-sw-navy px-5 text-sm font-bold text-white shadow-md transition active:scale-95">
                                Pakai
                            </button>
                        </form>
                    )}
                    {galatVoucher && (
                        <p className="hs-masuk mt-2 text-xs text-sw-merah">
                            {galatVoucher}
                        </p>
                    )}
                </Panel>

                {/* Pembayaran */}
                <Panel
                    ikon={Wallet}
                    judul="Metode pembayaran"
                    selesai={bayarOk}
                >
                    {galat_bayar && (
                        <p className="rounded-xl bg-sw-merah/10 p-3 text-sm text-sw-merah">
                            {galat_bayar}
                        </p>
                    )}
                    {!galat_bayar && channels.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                            Belum ada metode pembayaran yang aktif.
                        </p>
                    )}
                    <div className="space-y-4">
                        {grup.map(([nama, daftar]) => (
                            <div key={nama} className="space-y-2">
                                <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                                    <span className="h-px w-3 bg-border" />
                                    {nama}
                                    <span className="h-px flex-1 bg-border" />
                                </div>
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                    {daftar.map((c) => (
                                        <Kanal
                                            key={c.code}
                                            c={c}
                                            aktif={bayar === c.code}
                                            onClick={() => setBayar(c.code)}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                    {kurang && (
                        <p className="mt-3 text-xs text-sw-merah">
                            Total pembayaran minimal {rupiah(kurang)} untuk
                            metode ini.
                        </p>
                    )}
                    {lebih && (
                        <p className="mt-3 text-xs text-sw-merah">
                            Total pembayaran maksimal {rupiah(lebih)} untuk
                            metode ini.
                        </p>
                    )}
                </Panel>

                <section className="rounded-2xl border bg-card p-4 shadow-sm">
                    <label
                        htmlFor="catatan"
                        className="mb-2 flex items-center gap-2.5 font-bold"
                    >
                        <span className="flex size-8 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                            <MessageSquareText className="size-4" />
                        </span>
                        Catatan{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                            (opsional)
                        </span>
                    </label>
                    <textarea
                        id="catatan"
                        rows={2}
                        maxLength={500}
                        value={catatan}
                        onChange={(e) => setCatatan(e.target.value)}
                        placeholder="Pesan untuk penjual"
                        className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm transition outline-none focus:border-sw-biru focus:ring-4 focus:ring-sw-biru/15"
                    />
                </section>

                {/* Ringkasan: gaya struk */}
                <div className="drop-shadow-sm">
                    <div className="rounded-t-2xl border border-b-0 bg-card p-4">
                        <h2 className="mb-3 font-bold">Ringkasan</h2>
                        <dl className="space-y-1.5 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">
                                    Subtotal
                                </dt>
                                <dd>{rupiah(subtotal)}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">
                                    Ongkos kirim
                                </dt>
                                <dd>{pilihan ? rupiah(ongkir) : '-'}</dd>
                            </div>
                            {diskon > 0 && (
                                <div className="flex justify-between text-emerald-600">
                                    <dt>Diskon voucher</dt>
                                    <dd>- {rupiah(diskon)}</dd>
                                </div>
                            )}
                            {biayaEst > 0 && (
                                <div className="flex justify-between">
                                    <dt className="text-muted-foreground">
                                        Biaya layanan (perkiraan)
                                    </dt>
                                    <dd>{rupiah(biayaEst)}</dd>
                                </div>
                            )}
                            <div className="flex justify-between border-t border-dashed pt-3 text-base font-extrabold">
                                <dt>Total</dt>
                                <dd className="text-sw-merah tabular-nums">
                                    {rupiah(totalTampil)}
                                </dd>
                            </div>
                        </dl>
                        <p className="mt-2 text-xs text-muted-foreground">
                            Total akhir dihitung ulang di server saat pesanan
                            dibuat.
                        </p>
                    </div>
                    <TepiStruk />
                </div>
            </div>

            <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t bg-background/95 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur">
                <div className="min-w-0 flex-1 leading-tight">
                    {petunjuk ? (
                        <div
                            key={petunjuk}
                            className="hs-masuk text-xs font-semibold text-amber-600 dark:text-amber-400"
                        >
                            {petunjuk}
                        </div>
                    ) : (
                        <div className="text-xs text-muted-foreground">
                            Total pembayaran
                        </div>
                    )}
                    <div className="text-lg font-extrabold text-sw-merah tabular-nums">
                        {rupiah(totalTampil)}
                    </div>
                </div>
                <button
                    disabled={!siapKirim}
                    onClick={buat}
                    className="relative flex h-12 items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-sw-merah to-sw-merah-tua px-8 text-sm font-bold text-white shadow-lg shadow-sw-merah/30 transition active:scale-95 disabled:opacity-40"
                >
                    {siapKirim && (
                        <span
                            aria-hidden
                            className="absolute inset-y-0 left-0 w-1/3 animate-kilau bg-white/25"
                        />
                    )}
                    {kirim && (
                        <Loader2 className="relative size-4 animate-spin" />
                    )}
                    <span className="relative">Buat pesanan</span>
                </button>
            </div>
        </>
    );
}

Checkout.layout = (page: ReactNode) => (
    <StoreLayout
        header="judul"
        judul="Checkout"
        kembali="/keranjang"
        nav={false}
    >
        {page}
    </StoreLayout>
);
