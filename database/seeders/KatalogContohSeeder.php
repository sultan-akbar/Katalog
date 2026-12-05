<?php

namespace Database\Seeders;

use App\Models\Kategori;
use App\Models\Produk;
use Illuminate\Database\Seeder;

class KatalogContohSeeder extends Seeder
{
    public function run(): void
    {
        $kategori = Kategori::firstOrCreate(
            ['slug' => 'cat-tembok'],
            ['nama' => 'Cat Tembok', 'urutan' => 1, 'aktif' => true],
        );

        $data = [
            ['nama' => 'Cat Tembok Interior Putih', 'slug' => 'cat-tembok-interior-putih', 'merek' => 'Avian',
                'varian' => [
                    ['sku' => 'CTI-PTH-5KG', 'nama_warna' => 'Putih Salju', 'warna_hex' => '#FFFFFF', 'label_ukuran' => '5 Kg', 'harga' => 185000, 'harga_modal' => 150000, 'berat_gram' => 5200],
                    ['sku' => 'CTI-PTH-20KG', 'nama_warna' => 'Putih Salju', 'warna_hex' => '#FFFFFF', 'label_ukuran' => '20 Kg', 'harga' => 640000, 'harga_modal' => 540000, 'berat_gram' => 20500],
                ]],
            ['nama' => 'Cat Tembok Eksterior Krem', 'slug' => 'cat-tembok-eksterior-krem', 'merek' => 'Nippon Paint',
                'varian' => [
                    ['sku' => 'CTE-KRM-5KG', 'nama_warna' => 'Krem Gading', 'warna_hex' => '#F5E6C8', 'label_ukuran' => '5 Kg', 'harga' => 235000, 'harga_modal' => 195000, 'berat_gram' => 5200],
                ]],
        ];

        foreach ($data as $d) {
            $produk = Produk::firstOrCreate(
                ['slug' => $d['slug']],
                [
                    'kategori_id' => $kategori->id,
                    'nama' => $d['nama'],
                    'merek' => $d['merek'],
                    'deskripsi' => 'Produk contoh untuk pengujian.',
                    'spesifikasi' => ['jenis' => 'tembok', 'hasil_akhir' => 'doff'],
                    'aktif' => true,
                ],
            );

            foreach ($d['varian'] as $v) {
                $produk->varian()->firstOrCreate(['sku' => $v['sku']], $v + ['stok' => 0, 'stok_minimum' => 5, 'aktif' => true]);
            }
        }

        $this->command?->info('Katalog contoh dibuat (1 kategori, 2 produk, 3 varian).');
    }
}
