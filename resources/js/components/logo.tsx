import { usePage } from '@inertiajs/react';

type Props = { varian?: 'ikon' | 'penuh'; className?: string; alt?: string };

export default function Logo({
    varian = 'ikon',
    className = '',
    alt = 'PT SinergiWarna',
}: Props) {
    const { toko } = usePage<{ toko?: { logo?: string | null } | null }>()
        .props;
    // logo yang diunggah di Admin → Pengaturan (jika ada) menggantikan ikon bawaan
    const kustom =
        varian === 'ikon' && toko?.logo ? `/storage/${toko.logo}` : null;
    const src =
        kustom ??
        (varian === 'penuh' ? '/icons/logo-penuh.png' : '/icons/logo-ikon.png');

    return (
        <img
            src={src}
            alt={alt}
            draggable={false}
            decoding="async"
            className={`object-contain select-none ${className}`}
        />
    );
}
