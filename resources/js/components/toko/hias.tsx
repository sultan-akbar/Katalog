import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';

/* ------------------------------------------------------------------ *
 * Keyframe bersama. Render <GayaHias /> sekali di tiap halaman.
 * ------------------------------------------------------------------ */
export function GayaHias() {
    return (
        <style>{`
            @keyframes hs-masuk { from { opacity: 0; transform: translateY(10px) scale(.98); } to { opacity: 1; transform: none; } }
            @keyframes hs-pop { 0% { transform: scale(0); } 60% { transform: scale(1.25); } 100% { transform: scale(1); } }
            @keyframes hs-denyut { from { transform: scale(1); opacity: .55; } to { transform: scale(2.6); opacity: 0; } }
            @keyframes hs-pindai { 0%, 100% { top: 6%; } 50% { top: 92%; } }
            @keyframes hs-goyang { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-8deg); } 75% { transform: rotate(8deg); } }
            @keyframes hs-naik { from { opacity: 0; transform: translate(-50%, 14px); } to { opacity: 1; transform: translate(-50%, 0); } }
            .hs-masuk { animation: hs-masuk .45s cubic-bezier(.2,.8,.2,1) both; }
            .hs-pop { animation: hs-pop .38s cubic-bezier(.3,1.6,.5,1) both; }
            .hs-denyut { animation: hs-denyut 1.8s ease-out infinite; }
            .hs-pindai { animation: hs-pindai 2.6s ease-in-out infinite; }
            .hs-goyang { animation: hs-goyang 2.4s ease-in-out infinite; }
            .hs-naik { animation: hs-naik .3s ease-out both; }
            @media (prefers-reduced-motion: reduce) {
                .hs-masuk, .hs-pop, .hs-denyut, .hs-pindai, .hs-goyang, .hs-naik { animation: none !important; }
            }
        `}</style>
    );
}

/* angka yang meluncur ke nilai baru (total, hemat, dll) */
export function useAngka(target: number, ms = 450) {
    const [n, setN] = useState(target);
    const dari = useRef(target);

    useEffect(() => {
        if (
            typeof window === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            dari.current = target;
            setN(target);
            return;
        }
        const a = dari.current;
        const t0 = performance.now();
        let raf = 0;
        const f = (t: number) => {
            const p = Math.min(1, (t - t0) / ms);
            const v = Math.round(a + (target - a) * (1 - Math.pow(1 - p, 3)));
            dari.current = v;
            setN(v);
            if (p < 1) raf = requestAnimationFrame(f);
        };
        raf = requestAnimationFrame(f);
        return () => cancelAnimationFrame(raf);
    }, [target, ms]);

    return n;
}

/* hitung mundur batas bayar */
export function Hitung({
    batas,
    kelas = '',
}: {
    batas: string;
    kelas?: string;
}) {
    const [sisa, setSisa] = useState<number | null>(null);
    useEffect(() => {
        const hitung = () =>
            setSisa(
                Math.max(
                    0,
                    Math.floor((Date.parse(batas) - Date.now()) / 1000),
                ),
            );
        hitung();
        const t = setInterval(hitung, 1000);
        return () => clearInterval(t);
    }, [batas]);
    if (sisa === null) return null;
    const dua = (n: number) => String(n).padStart(2, '0');
    return (
        <span className={`font-mono font-extrabold tabular-nums ${kelas}`}>
            {dua(Math.floor(sisa / 3600))}:{dua(Math.floor((sisa % 3600) / 60))}
            :{dua(sisa % 60)}
        </span>
    );
}

/* ------------------------------------------------------------------ *
 * Tahapan pesanan
 * -1 batal/kedaluwarsa, 0 menunggu bayar, 1 diproses, 2 dikirim, 4 selesai
 * ------------------------------------------------------------------ */
export function langkahPesanan(status: string): number {
    if (/batal|kedaluwarsa|gagal|expired/i.test(status)) return -1;
    if (/menunggu|belum/i.test(status)) return 0;
    if (/selesai|diterima/i.test(status)) return 4;
    if (/kirim|antar|jalan|tiba/i.test(status)) return 2;
    return 1;
}

const LANGKAH = ['Bayar', 'Diproses', 'Dikirim', 'Selesai'];

export function JejakPesanan({
    status,
    gelap = false,
}: {
    status: string;
    gelap?: boolean;
}) {
    const c = langkahPesanan(status);
    const [siap, setSiap] = useState(false);
    useEffect(() => {
        const r = requestAnimationFrame(() => setSiap(true));
        return () => cancelAnimationFrame(r);
    }, []);
    if (c < 0) return null;

    const sudah = gelap ? 'bg-white' : 'bg-sw-biru';
    const kini = gelap ? 'bg-white' : 'bg-sw-merah';
    const belum = gelap ? 'bg-white/30' : 'bg-muted-foreground/25';
    const jalur = gelap ? 'bg-white/25' : 'bg-muted-foreground/20';

    return (
        <ol className="flex">
            {LANGKAH.map((l, i) => {
                const selesai = i < c;
                const sekarang = i === c;
                return (
                    <li key={l} className="relative flex-1 last:flex-none">
                        <span className="relative block size-3.5">
                            {sekarang && (
                                <span
                                    className={`hs-denyut absolute inset-0 rounded-full ${kini}`}
                                />
                            )}
                            <span
                                className={`relative block size-full rounded-full transition-colors duration-500 ${selesai ? sudah : sekarang ? kini : belum}`}
                            />
                        </span>
                        {i < LANGKAH.length - 1 && (
                            <span
                                className={`absolute top-[6px] right-1 left-4 h-0.5 overflow-hidden rounded-full ${jalur}`}
                            >
                                <span
                                    className={`block size-full origin-left transition-transform duration-700 ${sudah}`}
                                    style={{
                                        transform: `scaleX(${siap && selesai ? 1 : 0})`,
                                        transitionDelay: `${i * 140}ms`,
                                    }}
                                />
                            </span>
                        )}
                        <span
                            className={`mt-1.5 block text-[10px] font-semibold ${
                                selesai || sekarang
                                    ? gelap
                                        ? 'text-white'
                                        : 'text-foreground'
                                    : gelap
                                      ? 'text-white/60'
                                      : 'text-muted-foreground'
                            }`}
                        >
                            {l}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

/* ------------------------------------------------------------------ *
 * Panel bertajuk: ikon gradien + tanda selesai
 * ------------------------------------------------------------------ */
type Ikon = ComponentType<{ className?: string }>;

export function Panel({
    ikon: Ikon,
    judul,
    warna = 'from-sw-biru to-sw-navy',
    selesai = false,
    kanan,
    kelas = '',
    children,
}: {
    ikon: Ikon;
    judul: string;
    warna?: string;
    selesai?: boolean;
    kanan?: ReactNode;
    kelas?: string;
    children: ReactNode;
}) {
    return (
        <section
            className={`rounded-2xl border bg-card p-4 shadow-sm ${kelas}`}
        >
            <div className="mb-3 flex items-center gap-2.5">
                <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm ${warna}`}
                >
                    <Ikon className="size-4" />
                </span>
                <h2 className="flex-1 font-bold tracking-tight">{judul}</h2>
                {kanan}
                {selesai && (
                    <span
                        key="ok"
                        className="hs-pop flex size-5 items-center justify-center rounded-full bg-emerald-500 text-white"
                    >
                        <Check className="size-3 [stroke-width:3.5]" />
                    </span>
                )}
            </div>
            {children}
        </section>
    );
}

/* tepi struk bergerigi di bawah kartu */
export function TepiStruk() {
    return (
        <div
            aria-hidden
            className="h-1.5 w-full"
            style={{
                background:
                    'conic-gradient(from -45deg at 50% 100%, var(--color-card) 90deg, transparent 0)',
                backgroundSize: '12px 6px',
            }}
        />
    );
}

/* tombol salin dengan umpan balik */
export function SalinKecil({
    teks,
    label = 'Salin',
}: {
    teks: string;
    label?: string;
}) {
    const [ok, setOk] = useState(false);
    useEffect(() => {
        if (!ok) return;
        const t = setTimeout(() => setOk(false), 1600);
        return () => clearTimeout(t);
    }, [ok]);
    const salin = async () => {
        try {
            await navigator.clipboard.writeText(teks);
            setOk(true);
        } catch {
            /* clipboard tidak tersedia */
        }
    };
    return (
        <button
            type="button"
            onClick={() => void salin()}
            className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition duration-200 active:scale-90 ${
                ok
                    ? 'bg-emerald-600 text-white'
                    : 'bg-sw-biru/10 text-sw-biru hover:bg-sw-biru hover:text-white'
            }`}
        >
            {ok ? (
                <Check key="y" className="hs-pop size-3.5 [stroke-width:3]" />
            ) : null}
            {ok ? 'Tersalin' : label}
        </button>
    );
}
