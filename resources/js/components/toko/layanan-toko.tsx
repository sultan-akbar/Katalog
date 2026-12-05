import {
    PackageCheck,
    ShieldCheck,
    Sparkles,
    Ticket,
    Truck,
    Wallet,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

type Props = {
    /** Nama ekspedisi + opsi lain, mis. ['JNE', 'TIKI', 'Kurir toko', 'Ambil di toko'] */
    pengiriman: string[];
};

const LANGKAH = ['Dikemas', 'Dikirim', 'Tiba'];

const v = (nama: string, nilai: string) => ({ [nama]: nilai }) as CSSProperties;

function Kartu({
    kelas = '',
    blob,
    children,
}: {
    kelas?: string;
    blob: string;
    children: ReactNode;
}) {
    return (
        <div
            className={`swl-kartu group relative overflow-hidden rounded-2xl border bg-card p-4 transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_26px_-14px_rgba(15,42,92,0.45)] sm:p-5 ${kelas}`}
        >
            {/* bercak warna yang melebar dari pojok saat disentuh */}
            <span
                aria-hidden
                className={`pointer-events-none absolute -top-10 -left-10 size-24 rounded-full transition-transform duration-700 ease-out group-hover:scale-[7] ${blob}`}
            />
            <div className="relative">{children}</div>
        </div>
    );
}

function Tile({
    warna,
    kelas = '',
    children,
}: {
    warna: string;
    kelas?: string;
    children: ReactNode;
}) {
    return (
        <span
            className={`relative flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md ${warna} ${kelas}`}
        >
            {children}
        </span>
    );
}

export default function LayananToko({ pengiriman }: Props) {
    const wadah = useRef<HTMLDivElement>(null);
    const [putar, setPutar] = useState(false);

    /* satu kali pertunjukan saat bagian ini pertama terlihat */
    useEffect(() => {
        const el = wadah.current;
        if (!el) return;
        let timer: ReturnType<typeof setTimeout>;
        const io = new IntersectionObserver(
            ([e]) => {
                if (!e.isIntersecting) return;
                setPutar(true);
                timer = setTimeout(() => setPutar(false), 3200);
                io.disconnect();
            },
            { threshold: 0.3 },
        );
        io.observe(el);
        return () => {
            io.disconnect();
            clearTimeout(timer);
        };
    }, []);

    return (
        <div ref={wadah} className={putar ? 'swl-putar' : ''}>
            <style>{`
                /* ---- keyframe ---- */
                @keyframes swl-truk {
                    0%   { left: 1.25rem; }
                    45%  { left: calc(100% + 2rem); }
                    46%  { left: -2.5rem; }
                    100% { left: 1.25rem; }
                }
                @keyframes swl-aspal {
                    from { background-position-x: 0; }
                    to   { background-position-x: -60px; }
                }
                @keyframes swl-koin {
                    0%   { transform: translateY(-16px) scale(.6); opacity: 0; }
                    30%  { opacity: 1; }
                    70%  { transform: translateY(6px) scale(1); opacity: 1; }
                    100% { transform: translateY(10px) scale(.5); opacity: 0; }
                }
                @keyframes swl-goyang {
                    0%, 100% { transform: rotate(0); }
                    25% { transform: rotate(-9deg); }
                    50% { transform: rotate(7deg); }
                    75% { transform: rotate(-3deg); }
                }
                @keyframes swl-denyut {
                    from { transform: scale(1); opacity: .5; }
                    to   { transform: scale(2.2); opacity: 0; }
                }

                /* ---- pemicu: pertunjukan awal ATAU hover ---- */
                .swl-putar .swl-truk,
                .swl-kartu:hover .swl-truk { animation: swl-truk 1.8s ease-in-out both; }
                .swl-putar .swl-aspal,
                .swl-kartu:hover .swl-aspal { animation: swl-aspal 1.8s linear both; }
                .swl-putar .swl-koin,
                .swl-kartu:hover .swl-koin { animation: swl-koin 1s ease-in .15s both; }
                .swl-putar .swl-dompet,
                .swl-kartu:hover .swl-dompet { animation: swl-goyang .7s ease-in-out .9s both; }
                .swl-putar .swl-perisai::after,
                .swl-catatan:hover .swl-perisai::after { animation: swl-denyut .9s ease-out both; }

                /* tahapan pesanan terisi berurutan */
                .swl-isi { transform: scale(0); transition: transform .35s cubic-bezier(.3,1.6,.5,1); }
                .swl-garis { transform: scaleX(0); transform-origin: left; transition: transform .3s linear; }
                .swl-putar .swl-isi, .swl-kartu:hover .swl-isi { transform: scale(1); transition-delay: var(--k, 0s); }
                .swl-putar .swl-garis, .swl-kartu:hover .swl-garis { transform: scaleX(1); transition-delay: var(--k2, 0s); }

                /* tiket miring, kilau muncul */
                .swl-tiket { transition: transform .45s cubic-bezier(.3,1.5,.5,1); }
                .swl-kartu:hover .swl-tiket, .swl-putar .swl-tiket { transform: rotate(-14deg) scale(1.08); }
                .swl-kilau { transform: scale(0) rotate(-30deg); transition: transform .4s cubic-bezier(.3,1.7,.5,1); }
                .swl-kartu:hover .swl-kilau, .swl-putar .swl-kilau { transform: scale(1) rotate(0); transition-delay: var(--k, 0s); }

                .swl-perisai::after {
                    content: ''; position: absolute; inset: 0; border-radius: 9999px;
                    border: 2px solid currentColor; opacity: 0; pointer-events: none;
                }

                @media (prefers-reduced-motion: reduce) {
                    .swl-truk, .swl-aspal, .swl-koin, .swl-dompet,
                    .swl-perisai::after { animation: none !important; }
                    .swl-isi, .swl-garis, .swl-tiket, .swl-kilau { transition: none !important; }
                }
            `}</style>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {/* Pengiriman */}
                <Kartu kelas="sm:col-span-2 lg:col-span-2" blob="bg-sw-biru/10">
                    <div className="flex items-start gap-3.5">
                        <Tile warna="from-sw-biru to-sw-navy">
                            <Truck className="size-5" />
                        </Tile>
                        <div className="min-w-0">
                            <div className="text-[15px] font-extrabold tracking-tight">
                                Pengiriman fleksibel
                            </div>
                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                                Pilih diantar ke rumah atau ambil sendiri di
                                toko.
                            </p>
                        </div>
                    </div>

                    {/* jalan + truk */}
                    <div className="relative mt-5 h-8 overflow-hidden text-sw-biru/35">
                        <span
                            aria-hidden
                            className="swl-aspal absolute inset-x-0 bottom-1 h-0.5 [background-image:repeating-linear-gradient(90deg,currentColor_0_12px,transparent_12px_24px)] [background-size:60px_2px]"
                        />
                        <Truck
                            aria-hidden
                            className="swl-truk absolute bottom-1.5 left-5 size-6 text-sw-biru"
                        />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                        {pengiriman.length > 0 ? (
                            pengiriman.map((p) => (
                                <span
                                    key={p}
                                    className="cursor-default rounded-full bg-sw-biru/10 px-3 py-1 text-[11px] font-bold text-sw-biru transition duration-200 hover:-translate-y-0.5 hover:bg-sw-biru hover:text-white"
                                >
                                    {p}
                                </span>
                            ))
                        ) : (
                            <span className="text-xs text-muted-foreground">
                                Pilihan pengiriman segera hadir.
                            </span>
                        )}
                    </div>
                </Kartu>

                {/* Pembayaran */}
                <Kartu blob="bg-sw-merah/10">
                    <div className="relative w-fit">
                        <span
                            aria-hidden
                            className="swl-koin absolute -top-3 left-1/2 z-10 -ml-1.5 size-3 rounded-full bg-amber-400 opacity-0 ring-2 ring-amber-200"
                        />
                        <Tile
                            warna="from-sw-merah to-sw-merah-tua"
                            kelas="swl-dompet"
                        >
                            <Wallet className="size-5" />
                        </Tile>
                    </div>
                    <div className="mt-3 text-[15px] font-extrabold tracking-tight">
                        Pembayaran mudah
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        Beragam metode pembayaran lewat payment gateway
                        terpercaya.
                    </p>
                </Kartu>

                {/* Voucher */}
                <Kartu blob="bg-sw-merah/10">
                    <div className="relative w-fit">
                        <Sparkles
                            aria-hidden
                            style={v('--k', '.2s')}
                            className="swl-kilau absolute -top-2 -right-2 size-4 text-amber-400"
                        />
                        <Sparkles
                            aria-hidden
                            style={v('--k', '.35s')}
                            className="swl-kilau absolute -bottom-1 -left-2 size-3 text-sw-merah"
                        />
                        <Tile warna="from-sw-merah to-sw-merah-tua">
                            <Ticket className="swl-tiket size-5" />
                        </Tile>
                    </div>
                    <div className="mt-3 text-[15px] font-extrabold tracking-tight">
                        Voucher & promo
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        Gunakan kode voucher untuk potongan harga saat checkout.
                    </p>
                </Kartu>

                {/* Lacak pesanan */}
                <Kartu kelas="sm:col-span-2 lg:col-span-2" blob="bg-sw-biru/10">
                    <div className="flex items-start gap-3.5">
                        <Tile warna="from-sw-biru to-sw-navy">
                            <PackageCheck className="size-5" />
                        </Tile>
                        <div className="min-w-0">
                            <div className="text-[15px] font-extrabold tracking-tight">
                                Lacak pesanan
                            </div>
                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                                Pantau status pesanan dan nomor resi langsung
                                dari akun Anda.
                            </p>
                        </div>
                    </div>

                    <div className="mt-5 flex">
                        {LANGKAH.map((l, i) => (
                            <div
                                key={l}
                                className="relative flex-1 last:flex-none"
                                style={{
                                    ...v('--k', `${i * 0.4}s`),
                                    ...v('--k2', `${i * 0.4 + 0.3}s`),
                                }}
                            >
                                <span className="relative block size-3.5 rounded-full bg-muted-foreground/25">
                                    <span className="swl-isi absolute inset-0 rounded-full bg-sw-biru" />
                                </span>
                                {i < LANGKAH.length - 1 && (
                                    <span className="absolute top-[6px] right-1 left-4 h-0.5 overflow-hidden rounded-full bg-muted-foreground/20">
                                        <span className="swl-garis block size-full bg-sw-biru" />
                                    </span>
                                )}
                                <div className="mt-1.5 text-[10px] font-semibold text-muted-foreground sm:text-[11px]">
                                    {l}
                                </div>
                            </div>
                        ))}
                    </div>
                </Kartu>
            </div>

            <div className="swl-catatan group mt-3 flex items-center gap-3 rounded-xl bg-sw-biru/10 px-4 py-3 text-xs text-sw-biru transition hover:bg-sw-biru/15">
                <span className="swl-perisai relative flex shrink-0 text-sw-biru">
                    <ShieldCheck className="size-4 transition-transform duration-300 group-hover:scale-125" />
                </span>
                Harga dan stok selalu diperiksa ulang saat Anda checkout.
            </div>
        </div>
    );
}
