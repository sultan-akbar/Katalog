import { Link } from '@inertiajs/react';
import { ChevronRight, PaintBucket } from 'lucide-react';
import KartuProduk from '@/components/toko/kartu-produk';
import { SEMBUNYI_SCROLL } from '@/components/toko/tipe';
import type { ProdukKartu } from '@/components/toko/tipe';

type Props = {
    kategori: { id: number; nama: string; slug: string }[];
    unggulan: ProdukKartu[];
    terbaru: ProdukKartu[];
};

function SubJudul({ children }: { children: string }) {
    return (
        <h3 className="mb-2.5 text-sm font-bold tracking-tight text-foreground">
            {children}
        </h3>
    );
}

/* wadah geser mendatar yang melebar sampai tepi layar di HP */
const GESER = `-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 pt-1 md:-mx-6 md:px-6 ${SEMBUNYI_SCROLL}`;

export default function ProdukBeranda({ kategori, unggulan, terbaru }: Props) {
    if (terbaru.length === 0 && unggulan.length === 0) {
        return (
            <div className="group flex flex-col items-center gap-3 rounded-2xl border border-dashed p-10 text-center">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-sw-merah/10 text-sw-merah transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-12">
                    <PaintBucket className="size-7" />
                </span>
                <div>
                    <div className="text-sm font-bold">Rak masih kosong</div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        Produk cat sedang disiapkan, silakan cek lagi sebentar
                        lagi.
                    </p>
                </div>
            </div>
        );
    }

    const adaSub = kategori.length > 0 || unggulan.length > 0;

    return (
        <div className="space-y-6">
            {unggulan.length > 0 && (
                <div>
                    <SubJudul>Pilihan unggulan</SubJudul>
                    <div className={GESER}>
                        {unggulan.map((p) => (
                            <div
                                key={p.id}
                                className="w-40 shrink-0 snap-start sm:w-48"
                            >
                                <KartuProduk p={p} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {terbaru.length > 0 && (
                <div>
                    {adaSub && <SubJudul>Baru di toko</SubJudul>}
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 md:gap-4">
                        {terbaru.map((p) => (
                            <KartuProduk key={p.id} p={p} />
                        ))}
                    </div>
                </div>
            )}

            {/* tombol: cat membasahi dari kiri saat disentuh */}
            <Link
                href="/shop"
                className="group relative flex h-12 items-center justify-center gap-1.5 overflow-hidden rounded-full border-2 border-sw-biru text-sm font-extrabold text-sw-biru transition-colors duration-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sw-biru active:scale-[0.98]"
            >
                <span
                    aria-hidden
                    className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-sw-biru to-sw-navy transition-transform duration-500 ease-out group-hover:scale-x-100"
                />
                <span className="relative">Lihat semua produk</span>
                <ChevronRight className="relative size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
        </div>
    );
}
