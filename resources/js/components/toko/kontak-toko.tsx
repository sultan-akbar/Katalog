import { ChevronRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { ReactNode } from 'react';

type Props = {
    alamat?: string | null;
    telepon?: string | null;
    email?: string | null;
    /** nomor WhatsApp yang sudah dinormalisasi (hasil nomorWa) */
    wa: string;
};

type Baris = {
    id: string;
    href: string;
    luar?: boolean;
    judul: string;
    sub: string;
    ikon: ReactNode;
    /* kelas ditulis utuh supaya terbaca Tailwind */
    sapu: string;
    tile: string;
};

function BarisKontak({ b }: { b: Baris }) {
    return (
        <a
            href={b.href}
            {...(b.luar
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            className="swk-baris group relative flex items-center gap-3.5 overflow-hidden rounded-2xl border bg-card p-3.5 transition duration-300 hover:-translate-y-0.5 hover:border-transparent hover:shadow-lg focus-visible:outline-2 focus-visible:outline-sw-biru active:scale-[0.98]"
        >
            <span
                aria-hidden
                className={`absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100 ${b.sapu}`}
            />
            <span
                className={`relative flex size-11 shrink-0 items-center justify-center rounded-xl transition duration-300 group-hover:bg-white/20 group-hover:text-white ${b.tile}`}
            >
                {b.ikon}
            </span>
            <span className="relative min-w-0 flex-1">
                <span className="block text-sm font-bold transition-colors duration-300 group-hover:text-white">
                    {b.judul}
                </span>
                <span className="block text-xs break-all text-muted-foreground transition-colors duration-300 group-hover:text-white/85">
                    {b.sub}
                </span>
            </span>
            <ChevronRight className="relative size-4 shrink-0 text-muted-foreground transition duration-300 group-hover:translate-x-1 group-hover:text-white" />
        </a>
    );
}

export default function KontakToko({ alamat, telepon, email, wa }: Props) {
    const baris: Baris[] = [];

    if (wa)
        baris.push({
            id: 'wa',
            href: `https://wa.me/${wa}`,
            luar: true,
            judul: 'WhatsApp',
            sub: 'Tanya stok atau warna langsung lewat chat',
            ikon: (
                <MessageCircle className="size-5 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12" />
            ),
            sapu: 'bg-emerald-600',
            tile: 'bg-emerald-600/10 text-emerald-600',
        });
    if (telepon)
        baris.push({
            id: 'telp',
            href: `tel:${telepon}`,
            judul: 'Telepon',
            sub: telepon,
            ikon: <Phone className="swk-getar size-5" />,
            sapu: 'bg-gradient-to-r from-sw-biru to-sw-navy',
            tile: 'bg-sw-biru/10 text-sw-biru',
        });
    if (email)
        baris.push({
            id: 'email',
            href: `mailto:${email}`,
            judul: 'Email',
            sub: email,
            ikon: (
                <Mail className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:-rotate-6" />
            ),
            sapu: 'bg-gradient-to-r from-sw-merah to-sw-merah-tua',
            tile: 'bg-sw-merah/10 text-sw-merah',
        });

    if (!alamat && baris.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                Informasi kontak belum diatur.
            </div>
        );
    }

    return (
        <div>
            <style>{`
                @keyframes swk-riak {
                    0%   { transform: translate(-50%, -50%) scale(.3); opacity: 0; }
                    10%  { opacity: .55; }
                    100% { transform: translate(-50%, -50%) scale(3.2); opacity: 0; }
                }
                @keyframes swk-getar {
                    0%, 100% { transform: rotate(0); }
                    15% { transform: rotate(-16deg); }
                    30% { transform: rotate(14deg); }
                    45% { transform: rotate(-12deg); }
                    60% { transform: rotate(10deg); }
                    75% { transform: rotate(-5deg); }
                }
                @keyframes swk-loncat {
                    0%, 100% { transform: translate(-50%, -100%); }
                    40% { transform: translate(-50%, calc(-100% - 14px)); }
                    65% { transform: translate(-50%, -100%); }
                    80% { transform: translate(-50%, calc(-100% - 4px)); }
                }
                .swk-riak { animation: swk-riak 2.8s ease-out infinite both; }
                .swk-pin { transform: translate(-50%, -100%); }
                .swk-baris:hover .swk-getar { animation: swk-getar .7s ease-in-out; }
                .swk-peta:hover .swk-pin { animation: swk-loncat .8s ease-out; }
                @media (prefers-reduced-motion: reduce) {
                    .swk-riak, .swk-baris:hover .swk-getar,
                    .swk-peta:hover .swk-pin { animation: none !important; }
                }
            `}</style>

            <p className="mb-4 max-w-md text-sm text-muted-foreground">
                Bingung memilih warna atau ingin memastikan stok? Tanyakan
                langsung ke kami.
            </p>

            <div className="grid gap-3 lg:grid-cols-5">
                {alamat && (
                    <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(alamat)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="swk-peta group relative block min-h-[15rem] overflow-hidden rounded-2xl border bg-muted/50 text-sw-biru shadow-sm transition duration-300 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-sw-biru sm:min-h-[17rem] lg:col-span-3 lg:min-h-[18rem]"
                    >
                        {/* peta bergaya ilustrasi (tanpa gambar, tanpa API) */}
                        <svg
                            aria-hidden
                            viewBox="0 0 400 260"
                            preserveAspectRatio="xMidYMid slice"
                            className="absolute inset-0 size-full transition-transform duration-700 ease-out group-hover:scale-105"
                        >
                            <g fill="currentColor" opacity=".07">
                                <rect
                                    x="14"
                                    y="14"
                                    width="88"
                                    height="56"
                                    rx="8"
                                />
                                <rect
                                    x="140"
                                    y="14"
                                    width="130"
                                    height="50"
                                    rx="8"
                                />
                                <rect
                                    x="310"
                                    y="22"
                                    width="80"
                                    height="44"
                                    rx="8"
                                />
                                <rect
                                    x="14"
                                    y="108"
                                    width="88"
                                    height="66"
                                    rx="8"
                                />
                                <rect
                                    x="140"
                                    y="102"
                                    width="62"
                                    height="60"
                                    rx="8"
                                />
                                <rect
                                    x="322"
                                    y="106"
                                    width="68"
                                    height="62"
                                    rx="8"
                                />
                                <rect
                                    x="140"
                                    y="210"
                                    width="110"
                                    height="40"
                                    rx="8"
                                />
                            </g>
                            <rect
                                x="214"
                                y="102"
                                width="62"
                                height="60"
                                rx="10"
                                fill="#10b981"
                                opacity=".16"
                            />
                            <path
                                d="M-10 238 C90 208 170 252 260 226 S380 212 410 226"
                                fill="none"
                                stroke="#38bdf8"
                                strokeWidth="14"
                                strokeLinecap="round"
                                opacity=".35"
                            />
                            <g
                                fill="none"
                                stroke="currentColor"
                                strokeLinecap="round"
                                opacity=".18"
                            >
                                <path d="M-10 84 H410" strokeWidth="10" />
                                <path d="M-10 186 H410" strokeWidth="10" />
                                <path d="M120 -10 V200" strokeWidth="10" />
                                <path
                                    d="M296 -10 C288 90 304 150 282 200"
                                    strokeWidth="9"
                                />
                                <path
                                    d="M-10 40 L90 84 M410 140 L330 186"
                                    strokeWidth="4"
                                />
                            </g>
                        </svg>

                        {/* penanda lokasi */}
                        <div className="absolute top-[40%] left-1/2">
                            <span
                                aria-hidden
                                className="swk-riak absolute top-0 left-0 size-10 rounded-full bg-sw-merah/40"
                            />
                            <span
                                aria-hidden
                                className="swk-riak absolute top-0 left-0 size-10 rounded-full bg-sw-merah/40 [animation-delay:1.4s]"
                            />
                        </div>
                        <MapPin className="swk-pin absolute top-[40%] left-1/2 size-11 fill-sw-merah text-white drop-shadow-[0_6px_6px_rgba(15,42,92,0.35)]" />

                        <div className="absolute inset-x-3 bottom-3 rounded-xl border bg-card/90 p-3.5 backdrop-blur">
                            <div className="text-xs font-semibold text-muted-foreground">
                                Alamat toko
                            </div>
                            <div className="mt-0.5 line-clamp-3 text-sm leading-snug font-semibold whitespace-pre-line text-foreground">
                                {alamat}
                            </div>
                            <div className="mt-2 inline-flex items-center text-xs font-bold text-sw-biru">
                                Buka di Google Maps
                                <ChevronRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                            </div>
                        </div>
                    </a>
                )}

                {baris.length > 0 && (
                    <div
                        className={
                            alamat
                                ? 'flex flex-col justify-center gap-3 lg:col-span-2'
                                : 'grid gap-3 sm:grid-cols-3 lg:col-span-5'
                        }
                    >
                        {baris.map((b) => (
                            <BarisKontak key={b.id} b={b} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
