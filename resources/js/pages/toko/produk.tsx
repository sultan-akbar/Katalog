import { Head, Link, router } from '@inertiajs/react';
import {
    Check,
    ChevronLeft,
    Minus,
    PackageCheck,
    Plus,
    Share2,
    ShieldCheck,
    Wallet,
} from 'lucide-react';
import { ReactNode, useEffect, useRef, useState } from 'react';
import Logo from '@/components/logo';
import { GayaHias } from '@/components/toko/hias';
import IkonKeranjang from '@/components/toko/ikon-keranjang';
import KartuProduk from '@/components/toko/kartu-produk';
import { ProdukKartu, SEMBUNYI_SCROLL } from '@/components/toko/tipe';
import { ringkas, rupiah } from '@/lib/format';
import { beliLangsung, tambahKeranjang } from '@/lib/keranjang';
import StoreLayout from '@/layouts/store-layout';

type Varian = {
    id: number;
    sku: string;
    warna: string;
    hex: string | null;
    ukuran: string;
    harga: number;
    harga_coret: number | null;
    tersedia: number;
    berat_gram: number;
};
type Props = {
    produk: {
        id: number;
        nama: string;
        slug: string;
        merek: string | null;
        deskripsi: string | null;
        spesifikasi: Record<string, string> | null;
        gambar: string[];
        kategori: { nama: string; slug: string } | null;
        terjual: number;
    };
    varian: Varian[];
    serupa: ProdukKartu[];
};

const LABEL_SPEK: Record<string, string> = {
    jenis: 'Jenis cat',
    hasil_akhir: 'Hasil akhir',
    daya_sebar: 'Daya sebar',
    waktu_kering: 'Waktu kering',
};
const unik = (arr: string[]) =>
    Array.from(new Set(arr)).filter((x) => x !== '');

function Galeri({ gambar, nama }: { gambar: string[]; nama: string }) {
    const [i, setI] = useState(0);
    const ref = useRef<HTMLDivElement>(null);
    const ke = (x: number) =>
        ref.current?.scrollTo({
            left: x * ref.current.clientWidth,
            behavior: 'smooth',
        });

    if (gambar.length === 0) {
        return (
            <div className="flex aspect-square w-full items-center justify-center bg-gradient-to-br from-sw-biru/10 to-sw-merah/10">
                <Logo
                    varian="ikon"
                    className="h-24 w-auto opacity-40 grayscale"
                />
            </div>
        );
    }
    return (
        <div>
            <div className="relative">
                <div
                    ref={ref}
                    onScroll={(e) =>
                        setI(
                            Math.round(
                                e.currentTarget.scrollLeft /
                                    e.currentTarget.clientWidth,
                            ),
                        )
                    }
                    className={`flex aspect-square w-full snap-x snap-mandatory overflow-x-auto bg-muted ${SEMBUNYI_SCROLL}`}
                >
                    {gambar.map((g, x) => (
                        <img
                            key={g}
                            src={g}
                            alt={`${nama} ${x + 1}`}
                            loading={x === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                            className="size-full min-w-full shrink-0 snap-center object-cover"
                        />
                    ))}
                </div>
                {gambar.length > 1 && (
                    <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/35 px-2.5 py-1.5 backdrop-blur">
                        {gambar.map((g, x) => (
                            <span
                                key={g}
                                className={`h-1.5 rounded-full bg-white transition-all duration-300 ${x === i ? 'w-5' : 'w-1.5 opacity-60'}`}
                            />
                        ))}
                    </div>
                )}
            </div>
            {gambar.length > 1 && (
                <div
                    className={`flex gap-2 overflow-x-auto bg-card px-4 py-2.5 md:bg-transparent md:px-0 ${SEMBUNYI_SCROLL}`}
                >
                    {gambar.map((g, x) => (
                        <button
                            key={g}
                            onClick={() => ke(x)}
                            aria-label={`Lihat foto ${x + 1}`}
                            className={`size-14 shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-card transition duration-200 ${
                                x === i
                                    ? 'ring-sw-merah'
                                    : 'opacity-60 ring-transparent hover:opacity-100'
                            }`}
                        >
                            <img
                                src={g}
                                alt=""
                                className="size-full object-cover"
                                loading="lazy"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function Produk({ produk, varian, serupa }: Props) {
    const awal = varian.find((v) => v.tersedia > 0) ?? varian[0];
    const [warna, setWarna] = useState(awal.warna);
    const [ukuran, setUkuran] = useState(awal.ukuran);
    const [qty, setQty] = useState(1);
    const [toast, setToast] = useState<string | null>(null);
    const [masuk, setMasuk] = useState(false);
    const [panjang, setPanjang] = useState(false);

    const terpilih =
        varian.find((v) => v.warna === warna && v.ukuran === ukuran) ?? awal;
    const daftarWarna = unik(varian.map((v) => v.warna));
    const daftarUkuran = unik(varian.map((v) => v.ukuran));
    const maks = Math.max(1, Math.min(terpilih.tersedia, 99));
    const habis = terpilih.tersedia <= 0;
    const diskon =
        terpilih.harga_coret !== null
            ? Math.round(
                  ((terpilih.harga_coret - terpilih.harga) /
                      terpilih.harga_coret) *
                      100,
              )
            : null;
    const hemat =
        terpilih.harga_coret !== null
            ? terpilih.harga_coret - terpilih.harga
            : 0;

    useEffect(() => {
        if (!toast) return;
        const t = setTimeout(() => setToast(null), 2400);
        return () => clearTimeout(t);
    }, [toast]);

    useEffect(() => {
        if (!masuk) return;
        const t = setTimeout(() => setMasuk(false), 1600);
        return () => clearTimeout(t);
    }, [masuk]);

    const pilihWarna = (w: string) => {
        const v =
            varian.find((x) => x.warna === w && x.ukuran === ukuran) ??
            varian.find((x) => x.warna === w && x.tersedia > 0) ??
            varian.find((x) => x.warna === w);
        if (v) {
            setWarna(v.warna);
            setUkuran(v.ukuran);
            setQty(1);
        }
    };
    const pilihUkuran = (u: string) => {
        const v =
            varian.find((x) => x.ukuran === u && x.warna === warna) ??
            varian.find((x) => x.ukuran === u && x.tersedia > 0) ??
            varian.find((x) => x.ukuran === u);
        if (v) {
            setWarna(v.warna);
            setUkuran(v.ukuran);
            setQty(1);
        }
    };

    const masukKeranjang = () => {
        if (terpilih.tersedia <= 0) return;
        const hasil = tambahKeranjang(
            terpilih.id,
            qty,
            Math.min(terpilih.tersedia, 99),
        );
        setMasuk(true);
        setToast(
            hasil.dibatasi
                ? `Stok tersisa ${terpilih.tersedia}, jumlah di keranjang disesuaikan`
                : 'Ditambahkan ke keranjang',
        );
    };
    const beliSekarang = () => {
        if (terpilih.tersedia <= 0) return;
        beliLangsung(terpilih.id, qty, Math.min(terpilih.tersedia, 99));
        router.visit('/keranjang');
    };

    const bagikan = async () => {
        try {
            if (navigator.share)
                await navigator.share({
                    title: produk.nama,
                    url: window.location.href,
                });
            else {
                await navigator.clipboard.writeText(window.location.href);
                setToast('Tautan disalin');
            }
        } catch {
            /* dibatalkan pengguna */
        }
    };

    const deskripsi = (produk.deskripsi ?? '').trim();
    const spek = Object.entries(produk.spesifikasi ?? {}).filter(([, v]) => v);

    const chipUkuran = (aktif: boolean, adaStok: boolean) =>
        `relative rounded-xl border-2 px-4 py-2 text-sm transition duration-200 active:scale-95 ${
            aktif
                ? 'border-sw-biru bg-sw-biru/10 font-bold text-sw-biru shadow-sm'
                : 'border-border bg-card hover:border-sw-biru/40'
        } ${adaStok ? '' : 'opacity-45'}`;

    return (
        <>
            <Head title={produk.nama}>
                {deskripsi && (
                    <meta
                        name="description"
                        content={deskripsi.replace(/\s+/g, ' ').slice(0, 150)}
                    />
                )}
            </Head>
            <GayaHias />

            <div className="md:grid md:grid-cols-2 md:gap-8 md:px-6 md:py-8">
                {/* Galeri */}
                <div className="relative md:sticky md:top-24 md:self-start">
                    <div className="md:overflow-hidden md:rounded-2xl">
                        <Galeri gambar={produk.gambar} nama={produk.nama} />
                    </div>
                    <div className="absolute inset-x-3 top-3 flex justify-between md:hidden">
                        <button
                            onClick={() =>
                                window.history.length > 1
                                    ? window.history.back()
                                    : router.visit('/shop')
                            }
                            aria-label="Kembali"
                            className="rounded-full bg-black/45 p-2 text-white backdrop-blur transition active:scale-90"
                        >
                            <ChevronLeft className="size-6" />
                        </button>
                        <div className="flex gap-2">
                            <button
                                onClick={() => void bagikan()}
                                aria-label="Bagikan"
                                className="rounded-full bg-black/45 p-2 text-white backdrop-blur transition active:scale-90"
                            >
                                <Share2 className="size-6" />
                            </button>
                            <IkonKeranjang className="bg-black/45 text-white backdrop-blur" />
                        </div>
                    </div>
                </div>

                {/* Info */}
                <div>
                    <div className="space-y-5 bg-card px-4 py-4 md:bg-transparent md:px-0 md:py-0">
                        <div>
                            {/* harga seperti label harga di kaleng */}
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <span className="text-[28px] leading-none font-extrabold tracking-tight text-sw-merah">
                                    {rupiah(terpilih.harga)}
                                </span>
                                {diskon !== null && (
                                    <span className="rounded-lg bg-gradient-to-r from-sw-merah to-sw-merah-tua px-2 py-1 text-xs font-extrabold text-white shadow-sm">
                                        -{diskon}%
                                    </span>
                                )}
                            </div>
                            {terpilih.harga_coret !== null && (
                                <div className="mt-1.5 flex items-center gap-2 text-xs">
                                    <span className="text-muted-foreground line-through">
                                        {rupiah(terpilih.harga_coret)}
                                    </span>
                                    <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-bold text-emerald-600">
                                        Hemat {rupiah(hemat)}
                                    </span>
                                </div>
                            )}
                            <h1 className="mt-3 text-lg leading-snug font-semibold">
                                {produk.nama}
                            </h1>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                {produk.merek && (
                                    <span className="rounded-full bg-sw-biru/10 px-2.5 py-1 font-semibold text-sw-biru">
                                        {produk.merek}
                                    </span>
                                )}
                                {produk.kategori && (
                                    <Link
                                        href={`/shop?kategori=${produk.kategori.slug}`}
                                        className="rounded-full bg-muted px-2.5 py-1 transition hover:bg-sw-merah/10 hover:text-sw-merah"
                                    >
                                        {produk.kategori.nama}
                                    </Link>
                                )}
                                <span>
                                    {produk.terjual > 0
                                        ? `${ringkas(produk.terjual)} terjual`
                                        : 'Produk baru'}
                                </span>
                            </div>
                        </div>

                        {/* warna: contoh warna bulat */}
                        {daftarWarna.length > 0 && (
                            <div>
                                <div className="mb-2.5 text-sm font-semibold">
                                    Warna:{' '}
                                    <span className="font-normal text-muted-foreground">
                                        {warna}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-x-3 gap-y-3">
                                    {daftarWarna.map((w) => {
                                        const contoh = varian.find(
                                            (v) => v.warna === w,
                                        );
                                        const adaStok = varian.some(
                                            (v) =>
                                                v.warna === w && v.tersedia > 0,
                                        );
                                        const aktif = warna === w;
                                        return (
                                            <button
                                                key={w}
                                                onClick={() => pilihWarna(w)}
                                                aria-pressed={aktif}
                                                aria-label={w}
                                                className="group flex w-14 flex-col items-center gap-1.5 text-center"
                                            >
                                                <span
                                                    className={`relative flex size-11 items-center justify-center overflow-hidden rounded-full border shadow-inner transition duration-200 group-active:scale-90 ${
                                                        aktif
                                                            ? 'scale-105 ring-2 ring-sw-biru ring-offset-2 ring-offset-card'
                                                            : 'group-hover:scale-105'
                                                    } ${adaStok ? '' : 'opacity-50'}`}
                                                    style={
                                                        contoh?.hex
                                                            ? {
                                                                  backgroundColor:
                                                                      contoh.hex,
                                                              }
                                                            : undefined
                                                    }
                                                >
                                                    {!contoh?.hex && (
                                                        <span className="text-sm font-bold text-muted-foreground">
                                                            {w.charAt(0)}
                                                        </span>
                                                    )}
                                                    {!adaStok && (
                                                        <span
                                                            aria-hidden
                                                            className="absolute inset-0 [background:linear-gradient(135deg,transparent_46%,rgba(0,0,0,.5)_47%,rgba(0,0,0,.5)_53%,transparent_54%)]"
                                                        />
                                                    )}
                                                </span>
                                                <span
                                                    className={`line-clamp-2 text-[10px] leading-tight ${aktif ? 'font-bold text-sw-biru' : 'text-muted-foreground'}`}
                                                >
                                                    {w}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {daftarUkuran.length > 0 && (
                            <div>
                                <div className="mb-2.5 text-sm font-semibold">
                                    Ukuran:{' '}
                                    <span className="font-normal text-muted-foreground">
                                        {ukuran}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {daftarUkuran.map((u) => {
                                        const adaStok = varian.some(
                                            (v) =>
                                                v.ukuran === u &&
                                                v.warna === warna &&
                                                v.tersedia > 0,
                                        );
                                        return (
                                            <button
                                                key={u}
                                                onClick={() => pilihUkuran(u)}
                                                aria-pressed={ukuran === u}
                                                className={chipUkuran(
                                                    ukuran === u,
                                                    adaStok,
                                                )}
                                            >
                                                {u}
                                                {ukuran === u && (
                                                    <Check
                                                        key="k"
                                                        className="hs-pop absolute -top-1.5 -right-1.5 size-4 rounded-full bg-sw-biru [stroke-width:3.5] p-0.5 text-white"
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-between rounded-2xl bg-muted/60 px-4 py-3">
                            <div>
                                <div className="text-sm font-semibold">
                                    Jumlah
                                </div>
                                <div
                                    className={`text-xs ${habis ? 'text-sw-merah' : terpilih.tersedia <= 5 ? 'font-semibold text-amber-600' : 'text-muted-foreground'}`}
                                >
                                    {habis
                                        ? 'Stok habis'
                                        : terpilih.tersedia <= 5
                                          ? `Tinggal ${terpilih.tersedia}, buruan`
                                          : 'Stok tersedia'}
                                </div>
                            </div>
                            <div className="flex items-center gap-1 rounded-full border bg-card shadow-sm">
                                <button
                                    disabled={habis || qty <= 1}
                                    onClick={() => setQty(Math.max(1, qty - 1))}
                                    aria-label="Kurangi"
                                    className="rounded-full p-2.5 transition active:scale-75 disabled:opacity-30"
                                >
                                    <Minus className="size-4" />
                                </button>
                                <span
                                    key={qty}
                                    className="hs-pop w-8 text-center text-sm font-bold"
                                >
                                    {habis ? 0 : Math.min(qty, maks)}
                                </span>
                                <button
                                    disabled={habis || qty >= maks}
                                    onClick={() =>
                                        setQty(Math.min(maks, qty + 1))
                                    }
                                    aria-label="Tambah"
                                    className="rounded-full p-2.5 transition active:scale-75 disabled:opacity-30"
                                >
                                    <Plus className="size-4" />
                                </button>
                            </div>
                        </div>

                        {/* Aksi: menempel di bawah pada HP */}
                        <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t bg-background/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:static md:z-auto md:border-0 md:bg-transparent md:p-0 md:pb-0 md:backdrop-blur-none">
                            <button
                                disabled={habis}
                                onClick={masukKeranjang}
                                className={`flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full border-2 text-sm font-bold transition duration-300 active:scale-[0.97] disabled:opacity-40 ${
                                    masuk
                                        ? 'border-emerald-600 bg-emerald-600 text-white'
                                        : 'border-sw-biru text-sw-biru hover:bg-sw-biru/5'
                                }`}
                            >
                                {masuk ? (
                                    <>
                                        <Check className="hs-pop size-4 [stroke-width:3]" />{' '}
                                        Masuk keranjang
                                    </>
                                ) : habis ? (
                                    'Stok habis'
                                ) : (
                                    <>
                                        <Plus className="size-4" /> Keranjang
                                    </>
                                )}
                            </button>
                            <button
                                disabled={habis}
                                onClick={beliSekarang}
                                className="relative h-12 flex-1 overflow-hidden rounded-full bg-gradient-to-r from-sw-merah to-sw-merah-tua text-sm font-bold text-white shadow-lg shadow-sw-merah/30 transition active:scale-[0.97] disabled:opacity-40"
                            >
                                {!habis && (
                                    <span
                                        aria-hidden
                                        className="absolute inset-y-0 left-0 w-1/3 animate-kilau bg-white/25"
                                    />
                                )}
                                <span className="relative">Beli sekarang</span>
                            </button>
                        </div>

                        {/* jaminan belanja (sesuai fitur toko) */}
                        <div className="grid grid-cols-3 gap-2 text-center">
                            {[
                                {
                                    i: ShieldCheck,
                                    t: 'Harga & stok dicek saat checkout',
                                },
                                { i: Wallet, t: 'Banyak metode bayar' },
                                { i: PackageCheck, t: 'Pesanan bisa dilacak' },
                            ].map(({ i: I, t }) => (
                                <div
                                    key={t}
                                    className="rounded-xl bg-sw-biru/5 px-2 py-2.5"
                                >
                                    <I className="mx-auto size-4 text-sw-biru" />
                                    <div className="mt-1 text-[10px] leading-tight font-medium text-muted-foreground">
                                        {t}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Deskripsi & spesifikasi */}
                    <div className="space-y-3 px-4 pt-3 pb-4 md:mt-6 md:px-0 md:pt-0">
                        {spek.length > 0 && (
                            <div className="rounded-2xl border bg-card p-4">
                                <h2 className="mb-2 font-bold">Spesifikasi</h2>
                                <dl className="divide-y text-sm">
                                    {spek.map(([k, v]) => (
                                        <div
                                            key={k}
                                            className="flex justify-between gap-4 py-2"
                                        >
                                            <dt className="text-muted-foreground">
                                                {LABEL_SPEK[k] ??
                                                    k.replaceAll('_', ' ')}
                                            </dt>
                                            <dd className="text-right font-medium">
                                                {v}
                                            </dd>
                                        </div>
                                    ))}
                                    <div className="flex justify-between gap-4 py-2">
                                        <dt className="text-muted-foreground">
                                            Berat per kemasan
                                        </dt>
                                        <dd className="font-medium">
                                            {(
                                                terpilih.berat_gram / 1000
                                            ).toLocaleString('id-ID')}{' '}
                                            kg
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        )}
                        {deskripsi && (
                            <div className="rounded-2xl border bg-card p-4">
                                <h2 className="mb-2 font-bold">Deskripsi</h2>
                                <p
                                    className={`text-sm leading-relaxed whitespace-pre-line text-muted-foreground ${panjang ? '' : 'line-clamp-6'}`}
                                >
                                    {deskripsi}
                                </p>
                                {deskripsi.length > 280 && (
                                    <button
                                        onClick={() => setPanjang(!panjang)}
                                        className="mt-2 text-sm font-bold text-sw-biru"
                                    >
                                        {panjang
                                            ? 'Sembunyikan'
                                            : 'Selengkapnya'}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {serupa.length > 0 && (
                <section className="px-3 pb-6 md:px-6">
                    <h2 className="mb-3 flex items-center gap-2 px-1 text-lg font-bold tracking-tight">
                        <span className="h-5 w-1.5 rounded-full bg-gradient-to-b from-sw-merah to-sw-biru" />
                        Produk serupa
                    </h2>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 md:gap-4 lg:grid-cols-6">
                        {serupa.map((p) => (
                            <KartuProduk key={p.id} p={p} />
                        ))}
                    </div>
                </section>
            )}

            <div className="h-20 md:hidden" />

            {toast && (
                <div
                    role="status"
                    className="hs-naik fixed bottom-24 left-1/2 z-50 flex max-w-[90vw] items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-xl md:bottom-8"
                >
                    <Check className="size-4 shrink-0 text-emerald-400" />{' '}
                    {toast}
                </div>
            )}
        </>
    );
}

Produk.layout = (page: ReactNode) => (
    <StoreLayout header="tidak" nav={false}>
        {page}
    </StoreLayout>
);
