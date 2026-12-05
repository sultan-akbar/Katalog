<?php

namespace Database\Seeders;

use App\Models\ItemPesanan;
use App\Models\Pesanan;
use App\Models\RiwayatPesanan;
use App\Models\User;
use App\Models\VarianProduk;
use App\Services\StokService;
use Illuminate\Database\Seeder;

class PesananContohSeeder extends Seeder
{
    public function run(StokService $stok): void
    {
        if (Pesanan::where('nomor_pesanan', 'like', 'TEST-%')->exists()) {
            $this->command?->info('Pesanan contoh sudah ada.');

            return;
        }

        $varian = VarianProduk::with('produk')->where('aktif', true)->take(3)->get();
        if ($varian->isEmpty()) {
            $this->command?->warn('Buat produk dan varian dulu di /admin/produk.');

            return;
        }

        foreach ($varian as $v) {
            if ($v->stok - $v->stok_ditahan < 20) {
                $stok->catat($v, 'barang_masuk', 20, 'Stok contoh seeder');
            }
        }

        $pembeli = User::firstOrCreate(
            ['email' => 'pembeli@sinergiwarna.test'],
            ['name' => 'Budi Pembeli', 'password' => 'password123', 'telepon' => '081234567890'],
        );

        $skenario = [
            ['menunggu_pembayaran', 'ekspedisi'],
            ['dibayar', 'ekspedisi'],
            ['diproses', 'kurir_toko'],
            ['dikirim', 'ekspedisi'],
            ['dikirim', 'kurir_toko'],
            ['diproses', 'ambil_di_toko'],
            ['selesai', 'ekspedisi'],
            ['dibatalkan', 'ekspedisi'],
        ];

        foreach ($skenario as $i => [$status, $metode]) {
            $v = VarianProduk::with('produk')->find($varian[$i % $varian->count()]->id);
            $jumlah = ($i % 3) + 1;
            $subtotal = (float) $v->harga * $jumlah;
            $ongkir = $metode === 'ambil_di_toko' ? 0 : 15000;
            $dibayar = in_array($status, ['dibayar', 'diproses', 'dikirim', 'selesai'], true);

            $p = Pesanan::create([
                'nomor_pesanan' => sprintf('TEST-%03d', $i + 1),
                'pengguna_id' => $pembeli->id,
                'status' => $status,
                'subtotal' => $subtotal,
                'ongkos_kirim' => $ongkir,
                'total_bayar' => $subtotal + $ongkir,
                'total_hpp' => (float) $v->harga_modal * $jumlah,
                'nama_penerima' => 'Budi Pembeli',
                'telepon_penerima' => '081234567890',
                'alamat_tujuan' => "Jl. Contoh No. {$i}, Cakung, Jakarta Timur, DKI Jakarta 13910",
                'metode_kirim' => $metode,
                'ekspedisi_kode' => $metode === 'ekspedisi' ? 'jne' : null,
                'layanan' => $metode === 'ekspedisi' ? 'REG' : null,
                'nomor_resi' => $metode === 'ekspedisi' && in_array($status, ['dikirim', 'selesai'], true) ? 'JNE00'.($i + 1).'12345' : null,
                'kurir_nama' => $metode === 'kurir_toko' && $status === 'dikirim' ? 'Pak Joko' : null,
                'total_berat_gram' => ($v->berat_gram ?? 1000) * $jumlah,
                'status_kirim' => match ($status) {
                    'diproses' => 'disiapkan', 'dikirim' => $metode === 'kurir_toko' ? 'dalam_pengantaran' : 'dikirim',
                    'selesai' => 'terkirim', default => 'menunggu',
                },
                'batas_bayar_pada' => now()->addDay(),
                'dibayar_pada' => $dibayar ? now()->subHours($i) : null,
            ]);

            ItemPesanan::create([
                'pesanan_id' => $p->id,
                'varian_id' => $v->id,
                'produk_id' => $v->produk_id,
                'kategori_id' => $v->produk->kategori_id,
                'nama_produk' => $v->produk->nama,
                'nama_varian' => trim(($v->nama_warna ?? '').' '.($v->label_ukuran ?? '')) ?: null,
                'sku' => $v->sku,
                'harga' => $v->harga,
                'harga_modal' => $v->harga_modal,
                'jumlah' => $jumlah,
                'subtotal' => $subtotal,
            ]);

            RiwayatPesanan::create([
                'pesanan_id' => $p->id, 'jenis' => 'status', 'status' => 'menunggu_pembayaran',
                'judul' => 'Pesanan dibuat', 'sumber' => 'sistem', 'waktu_kejadian' => now()->subHours($i + 1),
            ]);

            if ($status === 'menunggu_pembayaran') {
                $stok->tahan($v, $jumlah, $p->id, "Pesanan {$p->nomor_pesanan}");
            } elseif ($dibayar) {
                $stok->jual($v, $jumlah, $p->id, false, "Pesanan {$p->nomor_pesanan}");
                RiwayatPesanan::create([
                    'pesanan_id' => $p->id, 'jenis' => 'status', 'status' => 'dibayar',
                    'judul' => 'Pembayaran diterima', 'sumber' => 'sistem', 'waktu_kejadian' => now()->subHours($i),
                ]);
            }
        }

        $this->command?->info('8 pesanan contoh dibuat (TEST-001 sampai TEST-008).');
    }
}
