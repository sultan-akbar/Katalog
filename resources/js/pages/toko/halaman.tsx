import { Head, Link } from '@inertiajs/react';
import { ChevronRight, MessageCircleQuestion } from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';
import FooterToko from '@/components/toko/footer-toko';
import { GayaHias } from '@/components/toko/hias';
import StoreLayout from '@/layouts/store-layout';

type Props = {
    judul: string;
    paragraf: string[];
    judul_seo: string;
    deskripsi_seo: string;
};

/*
 * Isi halaman hanya berupa daftar paragraf. Baris pendek tanpa tanda baca
 * penutup dianggap subjudul, supaya halaman panjang punya daftar isi.
 */
const subjudul = (p: string) => {
    const t = p.trim();
    return (
        t.length > 0 &&
        t.length <= 70 &&
        !t.includes('\n') &&
        !/[.!?:;,]$/.test(t)
    );
};

function useProgresBaca() {
    const [p, setP] = useState(0);
    useEffect(() => {
        const f = () => {
            const tinggi =
                document.documentElement.scrollHeight - window.innerHeight;
            setP(
                tinggi > 0
                    ? Math.min(1, Math.max(0, window.scrollY / tinggi))
                    : 0,
            );
        };
        f();
        window.addEventListener('scroll', f, { passive: true });
        window.addEventListener('resize', f);
        return () => {
            window.removeEventListener('scroll', f);
            window.removeEventListener('resize', f);
        };
    }, []);
    return p;
}

export default function Halaman({
    judul,
    paragraf,
    judul_seo,
    deskripsi_seo,
}: Props) {
    const progres = useProgresBaca();
    const isi = paragraf.map((teks, i) => ({
        teks,
        i,
        head: subjudul(teks) && i > 0,
    }));
    const daftarIsi = isi.filter((x) => x.head);
    const kata = paragraf.join(' ').split(/\s+/).filter(Boolean).length;
    const menit = Math.max(1, Math.round(kata / 200));
    const pertama = paragraf[0] ?? '';

    return (
        <>
            <Head title={judul_seo || judul}>
                {deskripsi_seo && (
                    <meta name="description" content={deskripsi_seo} />
                )}
            </Head>
            <GayaHias />

            {/* garis progres baca */}
            <div
                aria-hidden
                className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5"
            >
                <div
                    className="h-full origin-left bg-gradient-to-r from-sw-merah to-sw-biru"
                    style={{ transform: `scaleX(${progres})` }}
                />
            </div>

            <article className="mx-auto max-w-2xl px-4 py-6 md:py-10">
                <header className="hs-masuk">
                    <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                        <span className="h-5 w-1.5 rounded-full bg-gradient-to-b from-sw-merah to-sw-biru" />
                        Informasi toko
                        {paragraf.length > 0 && (
                            <span className="rounded-full bg-muted px-2 py-0.5">
                                {menit} menit baca
                            </span>
                        )}
                    </div>
                    <h1 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight md:text-4xl">
                        {judul}
                    </h1>
                    {/* garis tetes cat di bawah judul */}
                    <svg
                        aria-hidden
                        viewBox="0 0 160 14"
                        className="mt-3 h-3.5 w-40 text-sw-merah"
                        fill="currentColor"
                    >
                        <path d="M0 0H160V3C150 3 148 5 146 9C145 13 140 13 139 9C138 5 134 3 120 3H70C62 3 60 6 59 11C58 14 53 14 52 11C51 6 49 3 40 3H12C6 3 4 4 2 7C1 8 0 6 0 3Z" />
                    </svg>
                </header>

                {daftarIsi.length >= 3 && (
                    <nav
                        aria-label="Daftar isi"
                        className="mt-6 rounded-2xl border bg-card p-4 shadow-sm"
                    >
                        <div className="mb-2 text-xs font-bold text-muted-foreground">
                            Di halaman ini
                        </div>
                        <ol className="space-y-0.5">
                            {daftarIsi.map((h, n) => (
                                <li key={h.i}>
                                    <a
                                        href={`#bagian-${h.i}`}
                                        className="group flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition hover:bg-sw-biru/5"
                                    >
                                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-sw-biru/10 text-[11px] font-bold text-sw-biru transition group-hover:bg-sw-biru group-hover:text-white">
                                            {n + 1}
                                        </span>
                                        <span className="flex-1 font-medium">
                                            {h.teks}
                                        </span>
                                        <ChevronRight className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1" />
                                    </a>
                                </li>
                            ))}
                        </ol>
                    </nav>
                )}

                <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted-foreground">
                    {paragraf.length === 0 && <p>Isi halaman belum diisi.</p>}
                    {isi.map(({ teks, i, head }) =>
                        head ? (
                            <h2
                                key={i}
                                id={`bagian-${i}`}
                                className="scroll-mt-24 pt-4 text-lg font-extrabold tracking-tight text-foreground"
                            >
                                <span className="mr-2 inline-block h-4 w-1 rounded-full bg-gradient-to-b from-sw-merah to-sw-biru align-[-2px]" />
                                {teks}
                            </h2>
                        ) : i === 0 && pertama.length > 1 ? (
                            <p
                                key={i}
                                className="text-base whitespace-pre-line text-foreground/80"
                            >
                                <span className="float-left mt-1 mr-2 bg-gradient-to-br from-sw-merah to-sw-biru bg-clip-text text-5xl leading-[0.85] font-extrabold text-transparent">
                                    {teks.charAt(0)}
                                </span>
                                {teks.slice(1)}
                            </p>
                        ) : (
                            <p key={i} className="whitespace-pre-line">
                                {teks}
                            </p>
                        ),
                    )}
                </div>

                {/* ajakan bertanya */}
                <Link
                    href="/#kontak"
                    className="group relative mt-10 block overflow-hidden rounded-2xl bg-gradient-to-br from-sw-navy via-sw-biru to-sw-navy p-5 text-white shadow-lg shadow-sw-navy/20 transition duration-300 hover:-translate-y-0.5 active:scale-[0.99]"
                >
                    <div
                        aria-hidden
                        className="absolute -top-8 -right-6 size-28 rounded-full bg-sw-merah/60 blur-2xl transition-transform duration-700 group-hover:scale-150"
                    />
                    <div className="relative flex items-center gap-4">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                            <MessageCircleQuestion className="size-6" />
                        </span>
                        <div className="flex-1">
                            <div className="font-extrabold tracking-tight">
                                Masih ada yang belum jelas?
                            </div>
                            <div className="text-sm text-white/80">
                                Tanyakan langsung ke tim kami.
                            </div>
                        </div>
                        <ChevronRight className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                </Link>
            </article>
            <FooterToko />
        </>
    );
}

Halaman.layout = (page: ReactNode) => (
    <StoreLayout header="judul" judul="Informasi" kembali="/akun">
        {page}
    </StoreLayout>
);
