export type ProdukKartu = {
    id: number;
    slug: string;
    nama: string;
    merek: string | null;
    gambar: string | null;
    harga: number;
    harga_coret: number | null;
    diskon: number | null;
    terjual: number;
    habis: boolean;
};

export type TokoInfo = {
    nama: string;
    logo: string | null;
    telepon: string | null;
    whatsapp: string | null;
    email: string | null;
    alamat: string | null;
};

export type FooterInfo = {
    tentang: string;
    hak_cipta: string;
    kolom: { judul: string; tautan: { label: string; url: string }[] }[];
    sosial: { platform: string; url: string; aktif: boolean }[];
};

export const SEMBUNYI_SCROLL =
    '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden';
