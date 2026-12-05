export const STATUS_PESANAN: Record<string, { label: string; cls: string }> = {
    menunggu_pembayaran: {
        label: 'Menunggu pembayaran',
        cls: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    },
    dibayar: { label: 'Dibayar', cls: 'bg-sw-biru/10 text-sw-biru' },
    diproses: { label: 'Diproses', cls: 'bg-sw-biru/10 text-sw-biru' },
    dikirim: { label: 'Dikirim', cls: 'bg-sw-biru/10 text-sw-biru' },
    selesai: {
        label: 'Selesai',
        cls: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    },
    dibatalkan: { label: 'Dibatalkan', cls: 'bg-sw-merah/10 text-sw-merah' },
    kedaluwarsa: {
        label: 'Kedaluwarsa',
        cls: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400',
    },
    dikembalikan: {
        label: 'Dikembalikan',
        cls: 'bg-orange-500/10 text-orange-700 dark:text-orange-400',
    },
};

export const METODE_KIRIM: Record<string, string> = {
    ekspedisi: 'Ekspedisi',
    kurir_toko: 'Kurir toko',
    ambil_di_toko: 'Ambil di toko',
};
