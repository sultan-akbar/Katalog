<?php

namespace App\Enums;

enum Peran: string
{
    case Pelanggan = 'pelanggan';
    case SuperAdmin = 'super_admin';
    case AdminGudang = 'admin_gudang';
    case AdminKeuangan = 'admin_keuangan';
    case AdminKonten = 'admin_konten';

    public function isAdmin(): bool
    {
        return $this !== self::Pelanggan;
    }

    /** Daftar izin per peran. '*' = semua. */
    public function izin(): array
    {
        return match ($this) {
            self::Pelanggan => [],
            self::SuperAdmin => ['*'],
            self::AdminGudang => [
                'dashboard.lihat',
                'produk.lihat',
                'produk.ubah',
                'stok.lihat',
                'stok.ubah',
                'pesanan.lihat',
                'pesanan.ubah_status',
                'pengiriman.kelola',
                'laporan.stok',
                'refund.lihat',
            ],
            self::AdminKeuangan => [
                'dashboard.lihat',
                'pesanan.lihat',
                'pembayaran.lihat',
                'laporan.penjualan',
                'laporan.stok',
                'refund.lihat',
                'refund.proses',
            ],
            self::AdminKonten => [
                'dashboard.lihat',
                'produk.lihat',
                'produk.tambah',
                'produk.ubah',
                'kategori.kelola',
                'tampilan.banner',
                'tampilan.footer',
                'halaman.kelola',
            ],
        };
    }

    public function label(): string
    {
        return match ($this) {
            self::Pelanggan => 'Pelanggan',
            self::SuperAdmin => 'Super Admin',
            self::AdminGudang => 'Admin Gudang',
            self::AdminKeuangan => 'Admin Keuangan',
            self::AdminKonten => 'Admin Konten',
        };
    }

    public function boleh(string $izin): bool
    {
        $daftar = $this->izin();

        return in_array('*', $daftar, true) || in_array($izin, $daftar, true);
    }
}
