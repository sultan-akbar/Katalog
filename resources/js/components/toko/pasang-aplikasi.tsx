import { Download, Plus, Share } from 'lucide-react';
import { useEffect, useState } from 'react';
import Logo from '@/components/logo';

type EventPasang = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

/*
 * `beforeinstallprompt` hanya terbit sekali saat halaman dimuat, jadi
 * ditangkap di level modul agar tidak terlewat saat pindah halaman (Inertia).
 */
let tertunda: EventPasang | null = null;
const pendengar = new Set<() => void>();

if (typeof window !== 'undefined') {
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        tertunda = e as EventPasang;
        pendengar.forEach((f) => f());
    });
    window.addEventListener('appinstalled', () => {
        tertunda = null;
        pendengar.forEach((f) => f());
    });
}

/*
 * prompt   : browser siap menampilkan dialog instal (Android/Chrome/Edge/desktop)
 * ios      : Safari iPhone/iPad, instal manual lewat tombol Bagikan
 * ios-lain : Chrome/Firefox di iPhone, harus pindah ke Safari dulu
 * manual   : browser lain / event belum terbit, tunjukkan langkah lewat menu
 * sembunyi : sudah berjalan sebagai aplikasi terpasang
 */
type Mode = 'prompt' | 'ios' | 'ios-lain' | 'manual' | 'sembunyi';

function hitungMode(): Mode {
    if (typeof window === 'undefined') return 'sembunyi';

    const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return 'sembunyi';
    if (tertunda) return 'prompt';

    const ua = navigator.userAgent;
    const ios = /iphone|ipad|ipod/i.test(ua);
    if (ios) {
        const safari =
            /safari/i.test(ua) && !/crios|fxios|edgios|opios/i.test(ua);
        return safari ? 'ios' : 'ios-lain';
    }
    return 'manual';
}

function Langkah({
    ikon,
    children,
}: {
    ikon: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <li className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-white/20 text-sm leading-none font-bold">
                {ikon}
            </span>
            <span>{children}</span>
        </li>
    );
}

export default function PasangAplikasi() {
    const [mode, setMode] = useState<Mode | null>(null);
    const [panduan, setPanduan] = useState(false);

    useEffect(() => {
        const segarkan = () => setMode(hitungMode());
        segarkan();
        pendengar.add(segarkan);
        return () => {
            pendengar.delete(segarkan);
        };
    }, []);

    if (mode === null || mode === 'sembunyi') return null;

    const pasang = async () => {
        if (mode === 'prompt' && tertunda) {
            await tertunda.prompt();
            await tertunda.userChoice;
            tertunda = null;
            pendengar.forEach((f) => f());
            return;
        }
        setPanduan((v) => !v);
    };

    const butuhPanduan = mode !== 'prompt';

    return (
        <div className="swp group relative overflow-hidden rounded-3xl bg-gradient-to-br from-sw-navy via-sw-biru to-sw-navy p-4 text-white shadow-[0_10px_30px_-10px_rgba(15,42,92,0.6)] sm:p-5 md:px-7 md:py-5">
            <style>{`
                @keyframes swp-masuk {
                    from { opacity: 0; transform: translateY(14px) scale(.97); }
                    to   { opacity: 1; transform: none; }
                }
                @keyframes swp-tetes {
                    0%   { transform: translateY(-64px) scale(.7, 1.25); opacity: 0; }
                    15%  { opacity: 1; }
                    62%  { transform: translateY(0) scale(.9, 1.15); opacity: 1; }
                    75%  { transform: translateY(2px) scale(1.7, .35); opacity: .95; }
                    100% { transform: translateY(2px) scale(2.4, .1); opacity: 0; }
                }
                @keyframes swp-ikon {
                    0%, 62% { transform: scale(1); }
                    72%     { transform: scale(.92) rotate(-3deg); }
                    86%     { transform: scale(1.06) rotate(2deg); }
                    100%    { transform: scale(1) rotate(0); }
                }
                @keyframes swp-cincin {
                    from { transform: scale(.8); opacity: .7; }
                    to   { transform: scale(1.9); opacity: 0; }
                }
                @keyframes swp-kilau {
                    0%, 70% { transform: translateX(-140%) skewX(-20deg); }
                    100%    { transform: translateX(420%) skewX(-20deg); }
                }
                @keyframes swp-turun {
                    0%, 100% { transform: translateY(0); }
                    50%      { transform: translateY(2.5px); }
                }
                .swp { animation: swp-masuk .5s cubic-bezier(.2,.8,.2,1) both; }
                .swp-tetes { animation: swp-tetes 1.1s cubic-bezier(.5,0,.9,.6) .5s both; }
                .swp-ikon { animation: swp-ikon 1.4s ease-out .5s both; }
                .swp-cincin { animation: swp-cincin .9s ease-out 1.25s both; }
                .swp-kilau { animation: swp-kilau 4.5s ease-in-out 2.5s infinite; }
                .swp-btn:hover .swp-panah { animation: swp-turun .7s ease-in-out infinite; }
                @media (prefers-reduced-motion: reduce) {
                    .swp, .swp-tetes, .swp-ikon, .swp-cincin, .swp-kilau,
                    .swp-btn:hover .swp-panah { animation: none !important; }
                    .swp-tetes, .swp-cincin { opacity: 0; }
                }
            `}</style>

            <div
                aria-hidden
                className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-sw-merah/60 blur-2xl transition-transform duration-700 group-hover:scale-125"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute -bottom-12 left-1/3 size-28 rounded-full bg-sw-biru-muda/40 blur-2xl"
            />

            {/* HP: bertumpuk (teks lalu tombol penuh). Tablet/desktop: sejajar */}
            <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
                <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                    <div className="relative shrink-0">
                        <span
                            aria-hidden
                            className="swp-tetes absolute top-2 left-1/2 z-20 -ml-1.5 block h-3.5 w-3 rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-sw-merah"
                        />
                        <span
                            aria-hidden
                            className="swp-cincin absolute inset-0 rounded-2xl ring-2 ring-white/60"
                        />
                        <span className="swp-ikon flex size-14 items-center justify-center rounded-2xl bg-white shadow-lg ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6 sm:size-16">
                            <Logo varian="ikon" className="h-8 w-auto sm:h-9" />
                        </span>
                    </div>

                    <div className="min-w-0">
                        <h3 className="text-base leading-tight font-extrabold tracking-tight sm:text-[17px] md:text-lg">
                            Belanja cat cukup sekali tap
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-white/80 sm:text-[13px]">
                            Pasang di layar utama HP. Tidak perlu buka browser
                            dan mengetik alamat toko lagi.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={pasang}
                    aria-expanded={butuhPanduan ? panduan : undefined}
                    className="swp-btn relative inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full bg-white px-6 text-sm font-extrabold text-sw-merah shadow-lg transition duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-0 active:scale-[0.97] md:w-auto md:px-8"
                >
                    <span
                        aria-hidden
                        className="swp-kilau absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-sw-merah/20 to-transparent"
                    />
                    <Download className="swp-panah relative size-4" />
                    <span className="relative">
                        {butuhPanduan
                            ? 'Lihat cara memasang'
                            : 'install aplikasi'}
                    </span>
                </button>
            </div>

            {/* panduan manual, hanya untuk browser tanpa dialog instal otomatis */}
            {butuhPanduan && (
                <div
                    className={`relative grid transition-all duration-300 ${panduan ? 'mt-4 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                >
                    <ol className="grid gap-2.5 overflow-hidden text-xs text-white/90 sm:grid-cols-2">
                        {mode === 'ios' && (
                            <>
                                <Langkah ikon={<Share className="size-3.5" />}>
                                    Ketuk tombol Bagikan di bar Safari
                                </Langkah>
                                <Langkah ikon={<Plus className="size-3.5" />}>
                                    Pilih Tambah ke Layar Utama, lalu Tambah
                                </Langkah>
                            </>
                        )}
                        {mode === 'ios-lain' && (
                            <>
                                <Langkah ikon="1">
                                    Buka halaman ini di Safari
                                </Langkah>
                                <Langkah ikon={<Share className="size-3.5" />}>
                                    Ketuk Bagikan, pilih Tambah ke Layar Utama
                                </Langkah>
                            </>
                        )}
                        {mode === 'manual' && (
                            <>
                                <Langkah ikon="⋮">
                                    Buka menu browser (titik tiga atau ikon
                                    menu)
                                </Langkah>
                                <Langkah
                                    ikon={<Download className="size-3.5" />}
                                >
                                    Pilih Instal aplikasi atau Tambahkan ke
                                    layar utama
                                </Langkah>
                            </>
                        )}
                    </ol>
                </div>
            )}
        </div>
    );
}
