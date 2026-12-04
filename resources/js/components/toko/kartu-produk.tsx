import { Link } from '@inertiajs/react';
import Logo from '@/components/logo';
import { ringkas, rupiah } from '@/lib/format';
import type { ProdukKartu } from '@/components/toko/tipe';

export default function KartuProduk({ p }: { p: ProdukKartu }) {
    return (
        <Link
            href={`/produk/${p.slug}`}
            className="block overflow-hidden rounded-xl bg-card ring-1 ring-border/60 transition active:scale-[0.98]"
        >
            <div className="relative aspect-square bg-muted">
                {p.gambar ? (
                    <img
                        src={p.gambar}
                        alt={p.nama}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center bg-gradient-to-br from-sw-biru/10 to-sw-merah/10">
                        <Logo
                            varian="ikon"
                            className="h-12 w-auto opacity-40 grayscale"
                        />
                    </div>
                )}
                {p.diskon !== null && (
                    <span className="absolute top-2 left-2 rounded-md bg-sw-merah px-1.5 py-0.5 text-[11px] font-bold text-white">
                        -{p.diskon}%
                    </span>
                )}
                {p.habis && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-sm font-semibold text-white">
                        Stok habis
                    </div>
                )}
            </div>
            <div className="space-y-1 p-2.5">
                <h3 className="line-clamp-2 min-h-10 text-[13px] leading-5">
                    {p.nama}
                </h3>
                <div className="flex flex-wrap items-baseline gap-x-1.5">
                    <span className="text-base font-bold text-sw-merah">
                        {rupiah(p.harga)}
                    </span>
                    {p.harga_coret !== null && (
                        <span className="text-xs text-muted-foreground line-through">
                            {rupiah(p.harga_coret)}
                        </span>
                    )}
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span className="truncate">{p.merek ?? ''}</span>
                    <span className="shrink-0">
                        {p.terjual > 0
                            ? `${ringkas(p.terjual)} terjual`
                            : 'Baru'}
                    </span>
                </div>
            </div>
        </Link>
    );
}

export function KartuSkeleton() {
    return (
        <div className="overflow-hidden rounded-xl bg-card ring-1 ring-border/60">
            <div className="aspect-square animate-pulse bg-muted" />
            <div className="space-y-2 p-2.5">
                <div className="h-3 w-full animate-pulse rounded bg-muted" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
            </div>
        </div>
    );
}
