import { Check, Copy, Ticket, Truck } from 'lucide-react';
import { useState } from 'react';

type Props = {
    kode: string;
    judul: string;
    syarat: string;
    /** URL gambar voucher yang diupload admin. Rasio ideal 16:7 (mis. 1312x576 px). */
    gambar?: string | null;
};

/* ---------- salin kode ---------- */

function useSalin(kode: string) {
    const [tersalin, setTersalin] = useState(false);

    const salin = async () => {
        try {
            await navigator.clipboard.writeText(kode);
        } catch {
            const t = document.createElement('textarea');
            t.value = kode;
            t.style.position = 'fixed';
            t.style.opacity = '0';
            document.body.appendChild(t);
            t.select();
            document.execCommand('copy');
            t.remove();
        }
        setTersalin(true);
        setTimeout(() => setTersalin(false), 2000);
    };

    return { tersalin, salin };
}

function TombolSalin({
    kode,
    tersalin,
    salin,
}: {
    kode: string;
    tersalin: boolean;
    salin: () => void;
}) {
    return (
        <button
            type="button"
            onClick={salin}
            aria-label={`Salin kode ${kode}`}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-white shadow-sm transition duration-200 hover:-translate-y-px hover:shadow-md active:scale-90 ${
                tersalin
                    ? 'bg-emerald-600'
                    : 'bg-gradient-to-r from-sw-merah to-sw-merah-tua'
            }`}
        >
            {tersalin ? (
                <>
                    <Check className="size-3.5 [stroke-width:3]" /> Tersalin
                </>
            ) : (
                <>
                    <Copy className="size-3.5" /> Salin
                </>
            )}
        </button>
    );
}

/*
 * Kotak kode: warna ditulis eksplisit (bukan dari token tema) supaya teks
 * kode selalu terbaca, apa pun tema atau warna kartunya.
 */
function KotakKode({ kode, kecil = false }: { kode: string; kecil?: boolean }) {
    return (
        <span
            className={`min-w-0 flex-1 rounded-lg border-2 border-dashed border-slate-400 bg-white text-center font-mono leading-tight font-extrabold tracking-wider break-all text-slate-900 ${
                kecil ? 'px-2 py-1.5 text-xs' : 'px-2.5 py-2 text-sm'
            }`}
        >
            {kode}
        </span>
    );
}

/* ---------- varian 1: gambar buatan sendiri ---------- */

function VoucherGambar({
    kode,
    judul,
    syarat,
    gambar,
}: Props & { gambar: string }) {
    const { tersalin, salin } = useSalin(kode);

    return (
        <div className="group relative aspect-[16/7] w-[min(20.5rem,88vw)] shrink-0 snap-start overflow-hidden rounded-2xl bg-muted shadow-[0_8px_18px_-8px_rgba(15,42,92,0.45)]">
            <img
                src={gambar}
                alt={`${judul}. ${syarat}`}
                loading="lazy"
                decoding="async"
                className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-2.5 pt-9 pb-2.5">
                <KotakKode kode={kode} kecil />
                <TombolSalin kode={kode} tersalin={tersalin} salin={salin} />
            </div>
        </div>
    );
}

/* ---------- varian 2: kartu contoh warna cat ---------- */

const VARIAN = [
    { blok: 'from-sw-merah to-sw-merah-tua', tetes: 'text-sw-merah-tua' },
    { blok: 'from-sw-biru to-sw-navy', tetes: 'text-sw-navy' },
    { blok: 'from-sw-merah-tua to-sw-navy', tetes: 'text-sw-navy' },
];

function pilihVarian(kode: string, ongkir: boolean) {
    if (ongkir) return VARIAN[1];
    let h = 0;
    for (const c of kode) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return VARIAN[h % 2 === 0 ? 0 : 2];
}

function VoucherContoh({ kode, judul, syarat }: Props) {
    const { tersalin, salin } = useSalin(kode);
    const ongkir = /ongkir|kirim/i.test(judul);
    const Ikon = ongkir ? Truck : Ticket;
    const v = pilihVarian(kode, ongkir);

    return (
        <div className="group w-[min(17.5rem,82vw)] shrink-0 snap-start transition-transform duration-300 ease-out hover:-translate-y-1 hover:-rotate-[0.8deg]">
            <div className="overflow-hidden rounded-2xl border bg-card shadow-[0_8px_18px_-8px_rgba(15,42,92,0.4)] transition-shadow duration-300 group-hover:shadow-[0_16px_26px_-10px_rgba(15,42,92,0.5)]">
                {/* blok warna ala kartu contoh cat */}
                <div
                    className={`relative h-[5.5rem] bg-gradient-to-b ${v.blok} px-4 pt-3.5 text-white`}
                >
                    <Ikon
                        aria-hidden
                        className="absolute -top-1 -right-2 size-24 rotate-12 text-white/15 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[24deg]"
                    />
                    <div className="relative text-[11px] font-semibold text-white/80">
                        {ongkir ? 'Gratis ongkir' : 'Potongan harga'}
                    </div>
                    <div className="relative mt-0.5 line-clamp-2 text-[19px] leading-[1.15] font-extrabold tracking-tight">
                        {judul}
                    </div>

                    {/* tetesan cat */}
                    <svg
                        aria-hidden
                        viewBox="0 0 280 22"
                        preserveAspectRatio="none"
                        className={`absolute top-full left-0 h-[1.35rem] w-full ${v.tetes}`}
                        fill="currentColor"
                    >
                        <path d="M0 0H280V3C272 3 270 6 268 13C267 19 261 19 260 13C258 6 254 3 240 3H190C182 3 180 8 179 14C178 18 172 18 171 14C170 8 168 3 158 3H98C90 3 88 9 87 20C86 22 80 22 79 20C78 9 76 3 66 3H26C16 3 14 6 12 11C11 14 5 14 4 11C3 7 2 3 0 3Z" />
                    </svg>
                </div>

                <div className="px-4 pt-6 pb-4">
                    <p className="line-clamp-2 min-h-[2rem] text-[11px] leading-snug text-muted-foreground">
                        {syarat || 'Berlaku untuk semua produk'}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                        <KotakKode kode={kode} />
                        <TombolSalin
                            kode={kode}
                            tersalin={tersalin}
                            salin={salin}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ---------- pintu masuk ---------- */

export default function VoucherCard(props: Props) {
    return props.gambar ? (
        <VoucherGambar {...props} gambar={props.gambar} />
    ) : (
        <VoucherContoh {...props} />
    );
}
