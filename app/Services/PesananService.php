<?php

namespace App\Services;

use App\Models\Pesanan;
use App\Models\RiwayatPesanan;
use App\Models\VarianProduk;
use App\Models\Voucher;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class PesananService
{
    /** Status sekarang => status berikutnya yang diizinkan. */
    public const ALUR = [
        'menunggu_pembayaran' => ['dibatalkan'],
        'dibayar' => ['diproses', 'dibatalkan'],
        'diproses' => ['dikirim', 'dibatalkan'],
        'dikirim' => ['selesai', 'dikembalikan'],
    ];

    public function __construct(private StokService $stok) {}

    public function aksiTersedia(Pesanan $pesanan): array
    {
        return self::ALUR[$pesanan->status] ?? [];
    }

    public function ubahStatus(Pesanan $pesanan, string $baru, array $d = []): void
    {
        DB::transaction(function () use ($pesanan, $baru, $d) {
            $p = Pesanan::with('item')->lockForUpdate()->findOrFail($pesanan->id);

            if (! in_array($baru, self::ALUR[$p->status] ?? [], true)) {
                throw new RuntimeException("Status \"{$p->status}\" tidak dapat diubah menjadi \"{$baru}\".");
            }

            $lama = $p->status;
            $update = ['status' => $baru];

            if ($baru === 'diproses') {
                $update['status_kirim'] = 'disiapkan';
                $judul = 'Pesanan sedang diproses';
            } elseif ($baru === 'dikirim') {
                $update['dikirim_pada'] = now();

                if ($p->metode_kirim === 'ekspedisi') {
                    $update['status_kirim'] = 'dikirim';
                    $update['nomor_resi'] = $d['nomor_resi'] ?? null;
                    $judul = 'Diserahkan ke '.strtoupper($p->ekspedisi_kode ?? 'ekspedisi').' (resi '.($d['nomor_resi'] ?? '-').')';
                } elseif ($p->metode_kirim === 'kurir_toko') {
                    $update['status_kirim'] = 'dalam_pengantaran';
                    $update['kurir_nama'] = $d['kurir_nama'] ?? null;
                    $update['kurir_telepon'] = $d['kurir_telepon'] ?? null;
                    $judul = 'Dalam pengantaran oleh kurir toko ('.($d['kurir_nama'] ?? '-').')';
                } else {
                    $update['status_kirim'] = 'disiapkan';
                    $judul = 'Pesanan siap diambil di toko';
                }
            } elseif ($baru === 'selesai') {
                $update['status_kirim'] = 'terkirim';
                $update['selesai_pada'] = now();
                if (! empty($d['foto_bukti_url'])) {
                    $update['foto_bukti_url'] = $d['foto_bukti_url'];
                }
                $judul = $p->metode_kirim === 'ambil_di_toko' ? 'Pesanan sudah diambil' : 'Pesanan diterima pembeli';
            } elseif ($baru === 'dikembalikan') {
                $update['status_kirim'] = 'dikembalikan';
                $judul = 'Pesanan dikembalikan';
            } else { // dibatalkan
                $judul = 'Pesanan dibatalkan';
                $this->batalkan($p, $lama);
            }

            $p->update($update);

            RiwayatPesanan::create([
                'pesanan_id' => $p->id,
                'jenis' => 'status',
                'status' => $baru,
                'judul' => $judul,
                'keterangan' => $d['catatan'] ?? null,
                'sumber' => 'admin',
                'dibuat_oleh' => auth()->id(),
                'waktu_kejadian' => now(),
            ]);
        });
    }

    private function batalkan(Pesanan $p, string $lama): void
    {
        $catatan = "Pesanan {$p->nomor_pesanan} dibatalkan";

        foreach ($p->item as $it) {
            $varian = VarianProduk::withTrashed()->find($it->varian_id);
            if (! $varian) {
                continue;
            }

            if ($lama === 'menunggu_pembayaran') {
                $this->stok->lepasTahan($varian, $it->jumlah, $p->id, $catatan);
            } else {
                // sudah dibayar: stok sudah terpotong, kembalikan
                $this->stok->catat($varian, 'retur', $it->jumlah, $catatan, $p->id);
            }
        }

        if ($lama === 'menunggu_pembayaran') {
            $p->pembayaran()->where('status', 'belum_dibayar')->update(['status' => 'gagal']);
        }

        if ($p->voucher_id) {
            Voucher::where('id', $p->voucher_id)->where('terpakai', '>', 0)->decrement('terpakai');
        }
    }
}
