import { Link, usePage } from '@inertiajs/react';
import Logo from '@/components/logo';
import { IkonSosmed, warnaSosmed } from '@/components/toko/ikon-sosmed';
import type { FooterInfo, TokoInfo } from '@/components/toko/tipe';

export default function FooterToko() {
    const { footer, toko } = usePage<{
        footer: FooterInfo | null;
        toko: TokoInfo | null;
    }>().props;
    if (!footer) return null;

    const sosial = footer.sosial ?? [];

    return (
        <footer className="mt-8 border-t bg-card/50">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:px-6 lg:grid-cols-12 lg:gap-12 lg:py-14">
                {/* Brand */}
                <div className="lg:col-span-5">
                    <Logo varian="penuh" className="h-10 w-auto" />
                    {footer.tentang && (
                        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                            {footer.tentang}
                        </p>
                    )}
                </div>

                {/* Navigasi */}
                <div className="hidden lg:col-span-3 lg:block lg:pl-6">
                    <h3 className="text-sm font-bold">Navigasi</h3>
                    <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                        <li>
                            <Link href="/" className="hover:text-sw-biru">
                                Beranda
                            </Link>
                        </li>
                        <li>
                            <Link href="/shop" className="hover:text-sw-biru">
                                Shop
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/keranjang"
                                className="hover:text-sw-biru"
                            >
                                Keranjang
                            </Link>
                        </li>
                        <li>
                            <Link href="/akun" className="hover:text-sw-biru">
                                Akun
                            </Link>
                        </li>
                    </ul>
                </div>

                {/* Sosial media */}
                {sosial.length > 0 && (
                    <div className="lg:col-span-4">
                        <h3 className="text-sm font-bold">Sosial Media</h3>
                        <p className="mt-4 text-sm text-muted-foreground">
                            Ikuti kami untuk info produk dan promo terbaru.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2.5">
                            {sosial.map((s) => (
                                <a
                                    key={s.url}
                                    href={s.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={s.platform}
                                    title={s.platform}
                                    className={`inline-flex items-center gap-2 rounded-full border bg-background px-3.5 py-2 text-xs font-semibold capitalize transition ${warnaSosmed(s.platform)}`}
                                >
                                    <IkonSosmed
                                        nama={s.platform}
                                        className="size-4"
                                    />
                                    {s.platform}
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="border-t">
                <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between md:px-6">
                    <span>{footer.hak_cipta}</span>
                    <span>PT SinergiWarna | Maju bersama</span>
                </div>
            </div>
        </footer>
    );
}
