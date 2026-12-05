<?php

namespace Database\Seeders;

use App\Models\Pembayaran;
use App\Models\Pesanan;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PembayaranContohSeeder extends Seeder
{
    public function run(): void
    {
        $metode = [['BRIVA', 'BRI Virtual Account'], ['QRIS', 'QRIS'], ['BCAVA', 'BCA Virtual Account'], ['OVO', 'OVO']];

        foreach (Pesanan::where('nomor_pesanan', 'like', 'TEST-%')->doesntHave('pembayaran')->get() as $i => $p) {
            [$kode, $nama] = $metode[$i % count($metode)];
            $dibayar = in_array($p->status, ['dibayar', 'diproses', 'dikirim', 'selesai'], true);
            $fee = $kode === 'QRIS' ? round((float) $p->total_bayar * 0.007) : 4250;

            Pembayaran::create([
                'pesanan_id' => $p->id,
                'merchant_ref' => $p->nomor_pesanan,
                'referensi_tripay' => $dibayar ? 'T'.strtoupper(Str::random(12)) : null,
                'kode_metode' => $kode,
                'nama_metode' => $nama,
                'jumlah' => $p->total_bayar,
                'biaya_merchant' => $fee,
                'jumlah_diterima' => $dibayar ? (float) $p->total_bayar - $fee : null,
                'status' => $dibayar ? 'dibayar' : ($p->status === 'dibatalkan' ? 'gagal' : 'belum_dibayar'),
                'batas_bayar_pada' => $p->batas_bayar_pada,
                'dibayar_pada' => $p->dibayar_pada,
            ]);
        }

        $this->command?->info('Pembayaran contoh dibuat.');
    }
}
