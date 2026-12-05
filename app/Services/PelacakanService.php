<?php

namespace App\Services;

use App\Models\Pesanan;
use App\Models\RiwayatPesanan;

class PelacakanService
{
    public function __construct(private RajaOngkirService $ro) {}

    /** @return int jumlah riwayat baru. 0 jika pelacakan belum aktif. */
    public function sinkron(Pesanan $p): int
    {
        if (! $this->ro->lacakAktif() || $p->metode_kirim !== 'ekspedisi' || blank($p->nomor_resi) || blank($p->ekspedisi_kode)) {
            return 0;
        }

        $hp = substr((string) preg_replace('/\D+/', '', (string) $p->telepon_penerima), -5);
        $hasil = $this->ro->lacak($p->nomor_resi, $p->ekspedisi_kode, $hp);

        $baru = 0;
        foreach ($hasil['manifest'] as $m) {
            $r = RiwayatPesanan::firstOrCreate(
                ['pesanan_id' => $p->id, 'sidik_jari' => sha1($m['waktu']->toDateTimeString().'|'.$m['judul'].'|'.$m['lokasi'])],
                [
                    'jenis' => 'pengiriman',
                    'status' => mb_substr($hasil['status'] ?: 'dikirim', 0, 40),
                    'judul' => mb_substr($m['judul'], 0, 150),
                    'lokasi' => $m['lokasi'] !== '' ? mb_substr($m['lokasi'], 0, 150) : null,
                    'sumber' => 'ekspedisi',
                    'waktu_kejadian' => $m['waktu'],
                ],
            );
            $baru += $r->wasRecentlyCreated ? 1 : 0;
        }

        $terakhir = collect($hasil['manifest'])->sortByDesc(fn ($m) => $m['waktu']->timestamp)->first();
        $update = [];
        if ($terakhir && $terakhir['lokasi'] !== '') {
            $update['lokasi_terakhir'] = mb_substr($terakhir['lokasi'], 0, 150);
        }
        if ($hasil['selesai'] && $p->status_kirim !== 'terkirim') {
            $update['status_kirim'] = 'terkirim'; // status pesanan diselesaikan pembeli/admin
        }
        if ($update) {
            $p->update($update);
        }

        return $baru;
    }
}
