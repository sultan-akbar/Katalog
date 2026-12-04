import { Head, Link, usePage } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ReactNode, useEffect, useRef, useState } from 'react';
import CipratanCat from '@/components/toko/cipratan-cat';
import FooterToko from '@/components/toko/footer-toko';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import KontakToko from '@/components/toko/kontak-toko';
import LayananToko from '@/components/toko/layanan-toko';
import PasangAplikasi from '@/components/toko/pasang-aplikasi';
import ProdukBeranda from '@/components/toko/produk-beranda';
import { useGulir } from '@/components/toko/smooth-scroll';
import Tautan from '@/components/toko/tautan';
import { ProdukKartu, SEMBUNYI_SCROLL, TokoInfo } from '@/components/toko/tipe';
import Logo from '@/components/logo';
import VoucherCard from '@/components/voucher-card';
import StoreLayout from '@/layouts/store-layout';
import { gsap, kurangiGerak, useGSAP } from '@/lib/gerak';
import { nomorWa } from '@/lib/format';

type Slide = {
    judul: string | null;
    subjudul: string | null;
    desktop: string;
    mobile: string | null;
    url: string | null;
    tombol: string | null;
};
type Props = {
    slide: Slide[];
    kategori: { id: number; nama: string; slug: string }[];
    voucher: {
        kode: string;
        judul: string;
        syarat: string;
        gambar?: string | null;
    }[];
    unggulan: ProdukKartu[];
    terbaru: ProdukKartu[];
    tentang: string[];
    layanan: {
        ekspedisi: string[];
        kurir_toko: boolean;
        ambil_di_toko: boolean;
    };
};

const PERUSAHAAN = 'PT SinergiWarna';
const TAB = [
    { id: 'sorotan', t: 'Sorotan' },
    { id: 'tentang', t: 'Tentang' },
    { id: 'layanan', t: 'Layanan' },
    { id: 'produk', t: 'Produk' },
    { id: 'kontak', t: 'Kontak' },
];
/* tinggi navbar toko + tab; dipakai sebagai offset saat scroll ke bagian */
const OFFSET_TAB = -112;

/* pembatas lebar agar tetap rapi di tablet, laptop, dan monitor lebar */
const WADAH = 'mx-auto w-full max-w-6xl';

function Judul({ children }: { children: ReactNode }) {
    return (
        <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight md:text-xl">
            <motion.span
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="h-5 w-1.5 origin-center rounded-full bg-gradient-to-b from-sw-merah to-sw-biru"
            />
            {children}
        </h2>
    );
}

function Bagian({
    id,
    judul,
    aksi,
    children,
}: {
    id?: string;
    judul: string;
    aksi?: { href: string; label: string };
    children: ReactNode;
}) {
    return (
        <section id={id} className="scroll-mt-28 px-4 py-5 md:px-6 md:py-8">
            <div className={WADAH}>
                <Muncul y={16}>
                    <div className="mb-3 flex items-center justify-between md:mb-4">
                        <Judul>{judul}</Judul>
                        {aksi && (
                            <Link
                                href={aksi.href}
                                className="inline-flex items-center text-sm font-semibold text-sw-biru"
                            >
                                {aksi.label} <ChevronRight className="size-4" />
                            </Link>
                        )}
                    </div>
                </Muncul>
                <Muncul delay={0.05}>{children}</Muncul>
            </div>
        </section>
    );
}

/* angka yang menghitung naik saat masuk layar (GSAP ScrollTrigger) */
function Angka({ nilai }: { nilai: number }) {
    const el = useRef<HTMLSpanElement>(null);
    const fmt = (v: number) => Math.round(v).toLocaleString('id-ID');

    useGSAP(
        () => {
            const node = el.current;
            if (!node) return;
            if (kurangiGerak()) {
                node.textContent = fmt(nilai);
                return;
            }
            const o = { v: 0 };
            gsap.to(o, {
                v: nilai,
                duration: 1.6,
                ease: 'power2.out',
                scrollTrigger: { trigger: node, start: 'top 92%', once: true },
                onUpdate: () => {
                    node.textContent = fmt(o.v);
                },
            });
        },
        { dependencies: [nilai] },
    );

    return (
        <span ref={el} className="tabular-nums">
            {fmt(nilai)}
        </span>
    );
}

function Hero({ slide }: { slide: Slide[] }) {
    const akar = useRef<HTMLDivElement>(null);
    const ref = useRef<HTMLDivElement>(null);
    const jeda = useRef(false);
    const [i, setI] = useState(0);

    /* GSAP: intro (tanpa slide) + parallax gambar (dengan slide), beda intensitas per ukuran layar */
    useGSAP(
        () => {
            if (kurangiGerak()) return;
            const mm = gsap.matchMedia();

            if (slide.length === 0) {
                gsap.from('.hero-anim', {
                    y: 28,
                    opacity: 0,
                    duration: 0.8,
                    ease: 'power3.out',
                    stagger: 0.12,
                });
                gsap.to('.hero-blob', {
                    y: -14,
                    duration: 3,
                    ease: 'sine.inOut',
                    yoyo: true,
                    repeat: -1,
                    stagger: 0.6,
                });
                return () => mm.revert();
            }

            mm.add(
                { besar: '(min-width: 768px)', kecil: '(max-width: 767px)' },
                (ctx) => {
                    const besar = Boolean(ctx.conditions?.besar);
                    gsap.fromTo(
                        '.hero-img',
                        { scale: 1.12, yPercent: 0 },
                        {
                            scale: 1.12,
                            yPercent: besar ? 5 : 3,
                            ease: 'none',
                            scrollTrigger: {
                                trigger: akar.current,
                                start: 'top top',
                                end: 'bottom top',
                                scrub: true,
                            },
                        },
                    );
                },
            );
            return () => mm.revert();
        },
        { scope: akar, dependencies: [slide.length] },
    );

    /* auto-geser carousel */
    useEffect(() => {
        if (slide.length < 2 || kurangiGerak()) return;
        const t = setInterval(() => {
            const el = ref.current;
            if (!el || jeda.current) return;
            const n =
                (Math.round(el.scrollLeft / el.clientWidth) + 1) % slide.length;
            el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' });
        }, 5000);
        return () => clearInterval(t);
    }, [slide.length]);

    if (slide.length === 0) {
        return (
            <div
                ref={akar}
                className="relative overflow-hidden bg-gradient-to-br from-sw-navy via-sw-biru to-sw-merah p-6 pb-8 text-white sm:p-8 md:rounded-2xl md:p-12 lg:p-16"
            >
                <div className="hero-blob absolute -top-10 -right-10 size-44 rounded-full bg-white/10 md:size-64" />
                <div className="hero-blob absolute right-14 -bottom-14 size-36 rounded-full bg-sw-merah/50 blur-xl md:size-52" />
                <div className="relative">
                    <span className="hero-anim inline-flex rounded-2xl bg-white p-2.5 shadow-lg">
                        <Logo varian="ikon" className="h-10 w-auto md:h-12" />
                    </span>
                    <div className="hero-anim mt-4 text-xs font-semibold tracking-widest text-white/80 uppercase">
                        Selamat datang di
                    </div>
                    <h1 className="hero-anim mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
                        {PERUSAHAAN}
                    </h1>
                    <p className="hero-anim mt-3 max-w-md text-sm text-white/90 md:max-w-xl md:text-base lg:text-lg">
                        Maju bersama. Belanja cat dan perlengkapan pengecatan
                        langsung dari HP: pilih, bayar, dan lacak pesanan dalam
                        satu aplikasi.
                    </p>
                    <Link
                        href="/shop"
                        className="hero-anim mt-5 inline-flex rounded-full bg-white px-6 py-2.5 text-sm font-bold text-sw-merah shadow-lg transition active:scale-95"
                    >
                        Belanja sekarang
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div ref={akar} className="relative overflow-hidden md:rounded-2xl">
            <div
                ref={ref}
                data-lenis-prevent-touch
                onScroll={(e) =>
                    setI(
                        Math.round(
                            e.currentTarget.scrollLeft /
                                e.currentTarget.clientWidth,
                        ),
                    )
                }
                onTouchStart={() => {
                    jeda.current = true;
                }}
                onTouchEnd={() => {
                    jeda.current = false;
                }}
                className={`flex snap-x snap-mandatory overflow-x-auto scroll-smooth ${SEMBUNYI_SCROLL}`}
            >
                {slide.map((s, idx) => (
                    <div
                        key={s.desktop}
                        className="relative aspect-[5/4] w-full shrink-0 snap-center overflow-hidden sm:aspect-[16/9] md:aspect-[8/3]"
                    >
                        <picture>
                            {s.mobile && (
                                <source
                                    media="(max-width: 767px)"
                                    srcSet={s.mobile}
                                />
                            )}
                            <img
                                src={s.desktop}
                                alt={s.judul ?? ''}
                                loading={idx === 0 ? 'eager' : 'lazy'}
                                decoding="async"
                                className="hero-img size-full object-cover"
                            />
                        </picture>
                        {(s.judul || s.subjudul || (s.tombol && s.url)) && (
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sw-navy/90 via-sw-navy/40 to-transparent p-5 pb-10 text-white md:p-10 md:pb-12">
                                <motion.div
                                    initial={false}
                                    animate={{
                                        opacity: i === idx ? 1 : 0,
                                        y: i === idx ? 0 : 18,
                                    }}
                                    transition={{
                                        duration: 0.55,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                    className="max-w-3xl"
                                >
                                    {s.judul && (
                                        <h2 className="text-xl leading-tight font-extrabold sm:text-2xl md:text-4xl">
                                            {s.judul}
                                        </h2>
                                    )}
                                    {s.subjudul && (
                                        <p className="mt-1 text-sm text-white/90 md:text-lg">
                                            {s.subjudul}
                                        </p>
                                    )}
                                    {s.tombol && s.url && (
                                        <Tautan
                                            href={s.url}
                                            className="mt-3 inline-flex rounded-full bg-sw-merah px-5 py-2 text-sm font-bold text-white shadow-lg transition active:scale-95"
                                        >
                                            {s.tombol}
                                        </Tautan>
                                    )}
                                </motion.div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
            {slide.length > 1 && (
                <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                    {slide.map((s, idx) => (
                        <motion.span
                            key={s.desktop}
                            animate={{ width: idx === i ? 20 : 6 }}
                            transition={{
                                type: 'spring',
                                stiffness: 400,
                                damping: 30,
                            }}
                            className={`h-1.5 rounded-full ${idx === i ? 'bg-sw-merah' : 'bg-white/70'}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function Beranda({
    slide,
    kategori,
    voucher,
    unggulan,
    terbaru,
    tentang,
    layanan,
}: Props) {
    const { toko } = usePage<{ toko: TokoInfo | null }>().props;
    const [aktif, setAktif] = useState('sorotan');
    const strip = useRef<HTMLDivElement>(null);
    const gulir = useGulir();

    // sorot tab sesuai bagian yang sedang terlihat
    useEffect(() => {
        const els = TAB.map((t) => document.getElementById(t.id)).filter(
            (e): e is HTMLElement => e !== null,
        );
        const io = new IntersectionObserver(
            (entries) => {
                const terlihat = entries
                    .filter((e) => e.isIntersecting)
                    .sort(
                        (a, b) =>
                            a.boundingClientRect.top - b.boundingClientRect.top,
                    )[0];
                if (terlihat) setAktif(terlihat.target.id);
            },
            { rootMargin: '-120px 0px -55% 0px' },
        );
        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, []);

    // geser strip tab agar tab aktif selalu di tengah
    useEffect(() => {
        const wadah = strip.current;
        const el = wadah?.querySelector<HTMLElement>('[data-aktif="true"]');
        if (wadah && el)
            wadah.scrollTo({
                left:
                    el.offsetLeft - wadah.clientWidth / 2 + el.clientWidth / 2,
                behavior: 'smooth',
            });
    }, [aktif]);

    const pergi = (id: string) => {
        const el = document.getElementById(id);
        if (el) gulir(el, OFFSET_TAB);
    };

    const wa = toko?.whatsapp ? nomorWa(toko.whatsapp) : '';
    const pengiriman = [
        ...layanan.ekspedisi.map((e) => e.toUpperCase()),
        layanan.kurir_toko ? 'Kurir toko' : null,
        layanan.ambil_di_toko ? 'Ambil di toko' : null,
    ].filter((x): x is string => Boolean(x));

    return (
        <>
            <Head title="Beranda" />

            {/* Navbar atas di dalam Beranda */}
            <div className="sticky top-14 z-30 border-b bg-background/95 backdrop-blur md:top-16">
                <div
                    ref={strip}
                    className={`mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 md:px-6 ${SEMBUNYI_SCROLL}`}
                    role="tablist"
                >
                    {TAB.map((t) => (
                        <button
                            key={t.id}
                            role="tab"
                            aria-selected={aktif === t.id}
                            data-aktif={aktif === t.id}
                            onClick={() => pergi(t.id)}
                            className={`relative shrink-0 px-4 py-3 text-sm font-bold transition-colors ${aktif === t.id ? 'text-sw-biru' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            {t.t}
                            {aktif === t.id && (
                                <motion.span
                                    layoutId="garis-tab-beranda"
                                    transition={{
                                        type: 'spring',
                                        stiffness: 500,
                                        damping: 38,
                                    }}
                                    className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-sw-merah to-sw-biru"
                                />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Sorotan */}
            <section id="sorotan" className="scroll-mt-28 md:px-6 md:pt-4">
                <div className={WADAH}>
                    <Hero slide={slide} />

                    <Muncul className="mt-5 px-4 md:px-0">
                        <PasangAplikasi />
                    </Muncul>

                    {voucher.length > 0 && (
                        <div className="mt-5 px-4 md:px-0">
                            <Muncul className="mb-2">
                                <Judul>Voucher untuk Anda</Judul>
                            </Muncul>
                            <Daftar
                                className={`flex snap-x gap-3 overflow-x-auto pb-4 ${SEMBUNYI_SCROLL}`}
                                jeda={0.08}
                            >
                                {voucher.map((v) => (
                                    <Butir
                                        key={v.kode}
                                        className="shrink-0 snap-start"
                                    >
                                        <VoucherCard
                                            kode={v.kode}
                                            judul={v.judul}
                                            syarat={v.syarat}
                                            gambar={v.gambar}
                                        />
                                    </Butir>
                                ))}
                            </Daftar>
                        </div>
                    )}
                </div>
            </section>

            {/* Tentang */}
            <Bagian id="tentang" judul={`Tentang ${PERUSAHAAN}`}>
                <div className="overflow-hidden rounded-2xl border bg-card md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                    <div className="relative flex h-44 items-center justify-center overflow-hidden bg-white md:h-auto md:min-h-64">
                        <CipratanCat />
                        <div className="relative z-10 w-fit rounded-2xl bg-white p-3 shadow-xl ring-1 ring-black/5">
                            <Logo
                                varian="penuh"
                                className="h-16 w-auto md:h-20"
                            />
                        </div>
                    </div>
                    <div className="space-y-3 p-5 text-sm leading-relaxed text-muted-foreground md:p-8 md:text-base">
                        {tentang.length > 0 ? (
                            tentang.map((p, idx) => <p key={idx}>{p}</p>)
                        ) : (
                            <p>
                                {PERUSAHAAN} melayani kebutuhan cat dan
                                perlengkapan pengecatan. Pesan langsung dari HP,
                                bayar dengan metode yang Anda suka, lalu pantau
                                pengirimannya sampai tiba.
                            </p>
                        )}
                    </div>
                </div>
            </Bagian>

            {/* Layanan */}
            <Bagian id="layanan" judul="Kemudahan berbelanja">
                <LayananToko pengiriman={pengiriman} />
            </Bagian>

            {/* Produk */}
            <Bagian
                id="produk"
                judul="Produk kami"
                aksi={{ href: '/shop', label: 'Lihat semua' }}
            >
                <ProdukBeranda
                    kategori={kategori}
                    unggulan={unggulan}
                    terbaru={terbaru}
                />
            </Bagian>

            {/* Kontak */}
            <Bagian id="kontak" judul="Hubungi kami">
                <KontakToko
                    alamat={toko?.alamat}
                    telepon={toko?.telepon}
                    email={toko?.email}
                    wa={wa}
                />
            </Bagian>

            <FooterToko />
        </>
    );
}

Beranda.layout = (page: ReactNode) => (
    <StoreLayout header="cari">{page}</StoreLayout>
);
