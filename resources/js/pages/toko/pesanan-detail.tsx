import { Head, Link, router } from '@inertiajs/react';
import {
    ChevronRight,
    Clock,
    ExternalLink,
    LifeBuoy,
    Loader2,
    MapPin,
    Package,
    PackageCheck,
    Phone,
    QrCode,
    ReceiptText,
    Truck,
    Wallet,
} from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';
import FlashToko from '@/components/toko/flash';
import {
    GayaHias,
    Hitung,
    JejakPesanan,
    langkahPesanan,
    Panel,
    SalinKecil,
    TepiStruk,
} from '@/components/toko/hias';
import { rupiah } from '@/lib/format';
import { ambilJson } from '@/lib/http';
import { tambahKeranjang } from '@/lib/keranjang';
import { METODE_KIRIM, STATUS_PESANAN } from '@/lib/pesanan';
import StoreLayout from '@/layouts/store-layout';

type Props = {
    pesanan: {
        nomor: string;
        status: string;
        tanggal: string;
        subtotal: number;
        ongkir: number;
        diskon: number;
        biaya: number;
        total: number;
        nama_penerima: string;
        telepon: string;
        alamat: string;
        metode_kirim: string;
        ekspedisi: string | null;
        resi: string | null;
        kurir_nama: string | null;
        kurir_telepon: string | null;
        status_kirim: string;
        lokasi_terakhir: string | null;
        foto_bukti: string | null;
        catatan: string | null;
        batas: string | null;
    };
    refund: { ada: boolean; status: string | null; bisa: boolean };
    item: {
        varian_id: number;
        nama: string;
        varian: string | null;
        harga: number;
        jumlah: number;
        subtotal: number;
        slug: string | null;
        gambar: string | null;
    }[];
    pembayaran: {
        metode: string;
        jumlah: number;
        kode_bayar: string | null;
        qr_url: string | null;
        pay_url: string | null;
        checkout_url: string | null;
        instruksi: { judul: string; langkah: string[] }[];
    } | null;
    riwayat: {
        id: number;
        jenis: string;
        judul: string;
        keterangan: string | null;
        lokasi: string | null;
        waktu: string;
    }[];
    bisa_batal: boolean;
    bisa_selesai: boolean;
    lacak: { aktif: boolean; bisa: boolean };
    sandbox: boolean;
};

function Teks({ s }: { s: string }) {
    return <>{s.split('**').map((t, i) => (i % 2 ? <b key={i}>{t}</b> : t))}</>;
}

export default function PesananDetail({
    pesanan: p,
    item,
    pembayaran,
    riwayat,
    bisa_batal,
    bisa_selesai,
    lacak,
    sandbox,
    refund,
}: Props) {
    const [cek, setCek] = useState(false);
    const s = STATUS_PESANAN[p.status] ?? { label: p.status, cls: 'bg-muted' };
    const urut = [...riwayat].reverse();
    const batal = langkahPesanan(p.status) < 0;

    // polling status selama menunggu pembayaran
    useEffect(() => {
        if (p.status !== 'menunggu_pembayaran') return;
        const t = setInterval(async () => {
            const r = await ambilJson<{ status: string }>(
                `/pesanan-saya/${p.nomor}/status`,
            );
            if (r.ok && r.data && r.data.status !== p.status) router.reload();
        }, 10000);
        return () => clearInterval(t);
    }, [p.nomor, p.status]);

    const aksi = (url: string, mulai?: () => void, akhir?: () => void) =>
        router.post(
            url,
            {},
            { preserveScroll: true, onStart: mulai, onFinish: akhir },
        );
    const beliLagi = () => {
        item.forEach((i) => tambahKeranjang(i.varian_id, i.jumlah));
        router.visit('/keranjang');
    };

    return (
        <>
            <Head title={`Pesanan ${p.nomor}`} />
            <GayaHias />
            <div className="mx-auto max-w-xl space-y-3 p-3 pb-10 md:py-8">
                <FlashToko />

                {/* hero status */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-sw-navy via-sw-biru to-sw-merah p-5 text-white shadow-lg shadow-sw-navy/25">
                    <div
                        aria-hidden
                        className="absolute -top-8 -right-8 size-32 rounded-full bg-white/10"
                    />
                    <div
                        aria-hidden
                        className="absolute -bottom-10 left-1/3 size-24 rounded-full bg-sw-merah/40 blur-2xl"
                    />
                    <div className="relative">
                        <div className="flex items-center justify-between gap-2 text-xs text-white/75">
                            <span className="font-mono">{p.nomor}</span>
                            <span>Dibuat {p.tanggal}</span>
                        </div>
                        <div className="mt-1.5 text-2xl font-extrabold tracking-tight">
                            {s.label}
                        </div>
                        {p.batas && (
                            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-sm backdrop-blur">
                                <Clock className="size-3.5" /> Bayar dalam{' '}
                                <Hitung batas={p.batas} />
                            </div>
                        )}
                        <div className="mt-5">
                            {batal ? (
                                <p className="text-sm text-white/80">
                                    Pesanan ini tidak dilanjutkan.
                                </p>
                            ) : (
                                <JejakPesanan status={p.status} gelap />
                            )}
                        </div>
                    </div>
                </div>

                {pembayaran && (
                    <Panel
                        ikon={Wallet}
                        judul="Selesaikan pembayaran"
                        warna="from-sw-merah to-sw-merah-tua"
                        kelas="border-sw-merah/30"
                    >
                        <div className="flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-sw-merah/10 to-transparent p-3">
                            <div>
                                <div className="text-xs text-muted-foreground">
                                    Total yang harus dibayar
                                </div>
                                <div className="text-2xl font-extrabold text-sw-merah tabular-nums">
                                    {rupiah(pembayaran.jumlah)}
                                </div>
                            </div>
                            <SalinKecil
                                teks={String(Math.round(pembayaran.jumlah))}
                            />
                        </div>
                        <div className="mt-2.5 text-sm text-muted-foreground">
                            Metode:{' '}
                            <b className="text-foreground">
                                {pembayaran.metode}
                            </b>
                        </div>

                        {pembayaran.kode_bayar && (
                            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border-2 border-dashed p-3">
                                <div className="min-w-0">
                                    <div className="text-xs text-muted-foreground">
                                        Kode bayar / Nomor VA
                                    </div>
                                    <div className="font-mono text-lg font-extrabold tracking-wider break-all">
                                        {pembayaran.kode_bayar}
                                    </div>
                                </div>
                                <SalinKecil teks={pembayaran.kode_bayar} />
                            </div>
                        )}
                        {pembayaran.qr_url && (
                            <div className="mt-3 flex flex-col items-center rounded-xl border bg-white p-4">
                                <div className="relative overflow-hidden rounded-lg">
                                    <img
                                        src={pembayaran.qr_url}
                                        alt="Kode QR pembayaran"
                                        className="size-56 object-contain"
                                    />
                                    <span
                                        aria-hidden
                                        className="hs-pindai absolute inset-x-2 h-0.5 rounded-full bg-sw-merah/70 shadow-[0_0_10px_2px_rgba(225,29,46,0.45)]"
                                    />
                                </div>
                                <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                                    <QrCode className="size-4" /> Pindai dengan
                                    aplikasi bank / e-wallet
                                </div>
                            </div>
                        )}

                        <div className="mt-4 space-y-2">
                            {pembayaran.pay_url && (
                                <a
                                    href={pembayaran.pay_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="relative flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-sw-merah to-sw-merah-tua text-sm font-bold text-white shadow-lg shadow-sw-merah/25 transition active:scale-[0.98]"
                                >
                                    <span
                                        aria-hidden
                                        className="absolute inset-y-0 left-0 w-1/3 animate-kilau bg-white/25"
                                    />
                                    <span className="relative">
                                        Bayar sekarang
                                    </span>{' '}
                                    <ExternalLink className="relative size-4" />
                                </a>
                            )}
                            {pembayaran.checkout_url && (
                                <a
                                    href={pembayaran.checkout_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-11 items-center justify-center gap-2 rounded-full border-2 border-sw-biru text-sm font-bold text-sw-biru transition hover:bg-sw-biru/5 active:scale-[0.98]"
                                >
                                    Buka halaman pembayaran{' '}
                                    <ExternalLink className="size-4" />
                                </a>
                            )}
                            <button
                                onClick={() =>
                                    aksi(
                                        `/pesanan-saya/${p.nomor}/cek-pembayaran`,
                                        () => setCek(true),
                                        () => setCek(false),
                                    )
                                }
                                disabled={cek}
                                className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-sw-biru to-sw-navy text-sm font-bold text-white transition active:scale-[0.98] disabled:opacity-60"
                            >
                                {cek && (
                                    <Loader2 className="size-4 animate-spin" />
                                )}{' '}
                                Saya sudah bayar, cek status
                            </button>
                        </div>

                        {sandbox && (
                            <p className="mt-3 rounded-lg bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400">
                                Mode uji: lakukan pembayaran lewat simulator di
                                panel Tripay (menu API & Integrasi → Simulator),
                                lalu tekan “cek status”.
                            </p>
                        )}

                        {pembayaran.instruksi.length > 0 && (
                            <div className="mt-4 space-y-2">
                                {pembayaran.instruksi.map((g) => (
                                    <details
                                        key={g.judul}
                                        className="group rounded-xl border p-3 transition open:border-sw-biru/40 open:bg-sw-biru/[0.03]"
                                    >
                                        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold">
                                            {g.judul}
                                            <ChevronRight className="size-4 text-muted-foreground transition-transform duration-300 group-open:rotate-90" />
                                        </summary>
                                        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
                                            {g.langkah.map((l, i) => (
                                                <li key={i}>
                                                    <Teks s={l} />
                                                </li>
                                            ))}
                                        </ol>
                                    </details>
                                ))}
                            </div>
                        )}
                    </Panel>
                )}

                {/* riwayat */}
                <Panel
                    ikon={ReceiptText}
                    judul="Status pesanan"
                    kanan={
                        lacak.bisa ? (
                            <button
                                onClick={() =>
                                    aksi(`/pesanan-saya/${p.nomor}/lacak`)
                                }
                                className="rounded-full bg-sw-biru/10 px-3 py-1 text-xs font-bold text-sw-biru transition hover:bg-sw-biru hover:text-white active:scale-95"
                            >
                                Perbarui
                            </button>
                        ) : undefined
                    }
                >
                    {urut.length === 0 ? (
                        <p className="py-4 text-sm text-muted-foreground">
                            Belum ada riwayat.
                        </p>
                    ) : (
                        <ol className="relative ml-2 space-y-4 border-l-2 pl-5">
                            {urut.map((r, i) => (
                                <li key={r.id} className="relative">
                                    <span className="absolute top-1 -left-[27px] flex size-3">
                                        {i === 0 && (
                                            <span className="hs-denyut absolute inset-0 rounded-full bg-sw-merah" />
                                        )}
                                        <span
                                            className={`relative size-3 rounded-full border-2 border-card ${i === 0 ? 'bg-sw-merah' : 'bg-muted-foreground/40'}`}
                                        />
                                    </span>
                                    <div
                                        className={`text-sm ${i === 0 ? 'font-bold' : 'font-semibold'}`}
                                    >
                                        {r.judul}
                                    </div>
                                    {r.keterangan && (
                                        <div className="text-xs text-muted-foreground">
                                            {r.keterangan}
                                        </div>
                                    )}
                                    <div className="text-xs text-muted-foreground">
                                        {r.waktu}
                                        {r.lokasi ? ` · ${r.lokasi}` : ''}
                                    </div>
                                </li>
                            ))}
                        </ol>
                    )}
                </Panel>

                {/* pengiriman */}
                <Panel ikon={Truck} judul="Pengiriman">
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">
                                Metode
                            </span>
                            <span className="font-medium">
                                {METODE_KIRIM[p.metode_kirim] ?? p.metode_kirim}
                                {p.ekspedisi ? ` · ${p.ekspedisi}` : ''}
                            </span>
                        </div>
                        {p.resi && (
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-muted-foreground">
                                    No. resi
                                </span>
                                <span className="flex items-center gap-2">
                                    <span className="font-mono font-bold">
                                        {p.resi}
                                    </span>
                                    <SalinKecil teks={p.resi} />
                                </span>
                            </div>
                        )}
                        {p.kurir_nama && (
                            <div className="flex justify-between gap-4">
                                <span className="text-muted-foreground">
                                    Kurir
                                </span>
                                <span className="font-medium">
                                    {p.kurir_nama}
                                </span>
                            </div>
                        )}
                        {p.lokasi_terakhir && (
                            <div className="flex justify-between gap-4">
                                <span className="text-muted-foreground">
                                    Posisi terakhir
                                </span>
                                <span className="text-right font-medium">
                                    {p.lokasi_terakhir}
                                </span>
                            </div>
                        )}
                        {p.kurir_telepon && (
                            <a
                                href={`tel:${p.kurir_telepon}`}
                                className="mt-1 flex h-10 items-center justify-center gap-2 rounded-full bg-sw-biru/10 text-sm font-bold text-sw-biru transition hover:bg-sw-biru hover:text-white active:scale-[0.98]"
                            >
                                <Phone className="size-4" /> Hubungi kurir
                            </a>
                        )}
                    </div>
                    <div className="mt-3 flex gap-3 rounded-xl bg-muted/50 p-3 text-sm">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sw-merah/10 text-sw-merah">
                            <MapPin className="size-4" />
                        </span>
                        <div className="min-w-0">
                            <div className="font-semibold">
                                {p.nama_penerima}{' '}
                                <span className="font-normal text-muted-foreground">
                                    · {p.telepon}
                                </span>
                            </div>
                            <p className="mt-0.5 text-muted-foreground">
                                {p.alamat}
                            </p>
                            {p.catatan && (
                                <p className="mt-2 rounded-lg bg-card p-2 text-xs">
                                    Catatan: {p.catatan}
                                </p>
                            )}
                        </div>
                    </div>
                    {p.foto_bukti && (
                        <a
                            href={p.foto_bukti}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <img
                                src={p.foto_bukti}
                                alt="Bukti terima"
                                className="mt-3 w-full rounded-xl border object-cover"
                            />
                        </a>
                    )}
                </Panel>

                {/* barang: gaya struk */}
                <div className="drop-shadow-sm">
                    <div className="rounded-t-2xl border border-b-0 bg-card p-4">
                        <div className="mb-3 flex items-center gap-2.5">
                            <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-sw-biru to-sw-navy text-white">
                                <Package className="size-4" />
                            </span>
                            <h2 className="font-bold tracking-tight">Barang</h2>
                        </div>
                        <ul className="divide-y">
                            {item.map((i) => (
                                <li
                                    key={i.varian_id}
                                    className="flex gap-3 py-2.5 first:pt-0 last:pb-0"
                                >
                                    <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                                        {i.gambar ? (
                                            <img
                                                src={i.gambar}
                                                alt=""
                                                className="size-full object-cover"
                                            />
                                        ) : (
                                            <span className="flex size-full items-center justify-center text-muted-foreground">
                                                <Package className="size-4" />
                                            </span>
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1 text-sm">
                                        {i.slug ? (
                                            <Link
                                                href={`/produk/${i.slug}`}
                                                className="line-clamp-2 font-medium transition hover:text-sw-biru"
                                            >
                                                {i.nama}
                                            </Link>
                                        ) : (
                                            <div className="line-clamp-2 font-medium">
                                                {i.nama}
                                            </div>
                                        )}
                                        <div className="text-xs text-muted-foreground">
                                            {i.varian} · x{i.jumlah}
                                        </div>
                                    </div>
                                    <div className="text-sm font-bold">
                                        {rupiah(i.subtotal)}
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <dl className="mt-3 space-y-1.5 border-t border-dashed pt-3 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">
                                    Subtotal
                                </dt>
                                <dd>{rupiah(p.subtotal)}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">
                                    Ongkos kirim
                                </dt>
                                <dd>{rupiah(p.ongkir)}</dd>
                            </div>
                            {p.diskon > 0 && (
                                <div className="flex justify-between text-emerald-600">
                                    <dt>Diskon</dt>
                                    <dd>- {rupiah(p.diskon)}</dd>
                                </div>
                            )}
                            {p.biaya > 0 && (
                                <div className="flex justify-between">
                                    <dt className="text-muted-foreground">
                                        Biaya layanan
                                    </dt>
                                    <dd>{rupiah(p.biaya)}</dd>
                                </div>
                            )}
                            <div className="flex justify-between border-t border-dashed pt-2.5 text-base font-extrabold">
                                <dt>Total</dt>
                                <dd className="text-sw-merah tabular-nums">
                                    {rupiah(p.total)}
                                </dd>
                            </div>
                        </dl>
                    </div>
                    <TepiStruk />
                </div>

                {(refund.bisa || refund.ada) && (
                    <Link
                        href={`/pesanan-saya/${p.nomor}/refund`}
                        className="group flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-sw-merah/40 hover:shadow-md active:scale-[0.99]"
                    >
                        <span className="flex size-10 items-center justify-center rounded-xl bg-sw-merah/10 text-sw-merah transition-transform duration-300 group-hover:rotate-12">
                            <LifeBuoy className="size-5" />
                        </span>
                        <span className="flex-1">
                            <span className="block text-sm font-bold">
                                {refund.ada
                                    ? 'Lihat klaim refund'
                                    : 'Ada masalah dengan pesanan?'}
                            </span>
                            <span className="block text-xs text-muted-foreground capitalize">
                                {refund.ada
                                    ? `Status: ${refund.status}`
                                    : 'Ajukan klaim dengan bukti video unboxing'}
                            </span>
                        </span>
                        <ChevronRight className="size-5 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                )}

                <div className="space-y-2">
                    {bisa_selesai && (
                        <button
                            onClick={() =>
                                window.confirm(
                                    'Pesanan sudah Anda terima dengan baik?',
                                ) && aksi(`/pesanan-saya/${p.nomor}/selesai`)
                            }
                            className="relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-sw-merah to-sw-merah-tua text-sm font-bold text-white shadow-lg shadow-sw-merah/25 transition active:scale-[0.98]"
                        >
                            <span
                                aria-hidden
                                className="absolute inset-y-0 left-0 w-1/3 animate-kilau bg-white/25"
                            />
                            <PackageCheck className="relative size-5" />{' '}
                            <span className="relative">Pesanan diterima</span>
                        </button>
                    )}
                    {bisa_batal && (
                        <button
                            onClick={() =>
                                window.confirm('Batalkan pesanan ini?') &&
                                aksi(`/pesanan-saya/${p.nomor}/batalkan`)
                            }
                            className="h-11 w-full rounded-full border-2 border-sw-merah text-sm font-bold text-sw-merah transition hover:bg-sw-merah/5 active:scale-[0.98]"
                        >
                            Batalkan pesanan
                        </button>
                    )}
                    {['selesai', 'dibatalkan', 'kedaluwarsa'].includes(
                        p.status,
                    ) && (
                        <button
                            onClick={beliLagi}
                            className="h-11 w-full rounded-full border-2 border-sw-biru text-sm font-bold text-sw-biru transition hover:bg-sw-biru/5 active:scale-[0.98]"
                        >
                            Beli lagi
                        </button>
                    )}
                </div>
            </div>
        </>
    );
}

PesananDetail.layout = (page: ReactNode) => (
    <StoreLayout
        header="judul"
        judul="Detail pesanan"
        kembali="/pesanan-saya"
        nav={false}
    >
        {page}
    </StoreLayout>
);
