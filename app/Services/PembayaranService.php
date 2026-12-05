<?php

namespace App\Services;

use App\Models\Pembayaran;
use App\Models\Pesanan;
use App\Models\RiwayatPesanan;
use App\Models\VarianProduk;
use App\Models\Voucher;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class PembayaranService
{
    public function __construct(private StokService $stok, private TripayService $tripay) {}

    public static function petaStatus(string $tripay): string
    {
        return match (strtoupper($tripay)) {
            'PAID' => 'dibayar',
            'EXPIRED' => 'kedaluwarsa',
            'FAILED' => 'gagal',
            'REFUND' => 'dikembalikan',
            default => 'belum_dibayar',
        };
    }

    /** Terapkan status dari Tripay (callback / pengecekan). Aman dipanggil berulang. */
    public function terapkan(Pembayaran $bayar, string $statusTripay, ?int $paidAt = null, array $payload = []): void
    {
        $status = self::petaStatus($statusTripay);
        if ($status === 'belum_dibayar') {
            return;
        }

        DB::transaction(function () use ($bayar, $status, $paidAt, $payload) {
            $b = Pembayaran::lockForUpdate()->findOrFail($bayar->id);
            $p = Pesanan::with('item')->lockForUpdate()->findOrFail($b->pesanan_id);

            if ($payload) {
                $b->payload_callback = $payload;
                $b->callback_pada = now();
            }
            // status sama, atau sudah dibayar (hanya boleh berubah menjadi refund)
            if ($b->status === $status || ($b->status === 'dibayar' && $status !== 'dikembalikan')) {
                $b->save();

                return;
            }

            if ($status === 'dibayar') {
                $this->dibayar($b, $p, $paidAt);
            } elseif ($status === 'dikembalikan') {
                $b->status = 'dikembalikan';
                $b->save();
                $p->update(['catatan_admin' => trim(($p->catatan_admin ? $p->catatan_admin.' | ' : '').'Pembayaran dikembalikan (refund) oleh payment gateway.')]);
                $this->riwayat($p, $p->status, 'Pembayaran dikembalikan (refund)');
            } else { // kedaluwarsa | gagal
                $b->status = $status;
                $b->save();
                $this->kedaluwarsakan(
                    $p->id,
                    $status === 'kedaluwarsa' ? 'kedaluwarsa' : 'dibatalkan',
                    $status === 'kedaluwarsa' ? 'Pembayaran kedaluwarsa' : 'Pembayaran gagal',
                );
            }
        });
    }

    private function dibayar(Pembayaran $b, Pesanan $p, ?int $paidAt): void
    {
        $waktu = $paidAt ? CarbonImmutable::createFromTimestamp($paidAt) : now();
        $b->status = 'dibayar';
        $b->dibayar_pada = $waktu;
        $b->save();

        if ($p->status === 'menunggu_pembayaran') {
            foreach ($p->item as $it) {
                $v = VarianProduk::withTrashed()->find($it->varian_id);
                if ($v) {
                    $this->stok->jual($v, $it->jumlah, $p->id, true, "Pesanan {$p->nomor_pesanan}");
                }
            }
            $p->update(['status' => 'dibayar', 'dibayar_pada' => $waktu]);
            $this->riwayat($p, 'dibayar', 'Pembayaran diterima');

            return;
        }

        if (in_array($p->status, ['kedaluwarsa', 'dibatalkan'], true)) {
            // pembayaran masuk setelah pesanan batal/kedaluwarsa
            $cukup = $p->item->every(function ($it) {
                $v = VarianProduk::withTrashed()->find($it->varian_id);

                return $v && ($v->stok - $v->stok_ditahan) >= $it->jumlah;
            });

            if ($cukup) {
                foreach ($p->item as $it) {
                    $v = VarianProduk::withTrashed()->find($it->varian_id);
                    $this->stok->jual($v, $it->jumlah, $p->id, false, "Pesanan {$p->nomor_pesanan} (pembayaran terlambat)");
                }
                $p->update([
                    'status' => 'dibayar',
                    'dibayar_pada' => $waktu,
                    'catatan_admin' => 'Pembayaran diterima setelah pesanan batal/kedaluwarsa; pesanan diaktifkan kembali.',
                ]);
                $this->riwayat($p, 'dibayar', 'Pembayaran diterima (terlambat), pesanan diaktifkan kembali');
            } else {
                $p->update(['catatan_admin' => 'PERLU REFUND: pembayaran masuk setelah pesanan '.$p->status.' dan stok sudah tidak tersedia.']);
                $this->riwayat($p, $p->status, 'Pembayaran diterima setelah pesanan batal, perlu refund oleh admin');
            }
        }
    }

    /** Batalkan/kedaluwarsakan pesanan yang belum dibayar: lepas stok & voucher. */
    public function kedaluwarsakan(int $pesananId, string $statusBaru, string $judul): void
    {
        DB::transaction(function () use ($pesananId, $statusBaru, $judul) {
            $p = Pesanan::with('item')->lockForUpdate()->find($pesananId);
            if (! $p || $p->status !== 'menunggu_pembayaran') {
                return;
            }
            foreach ($p->item as $it) {
                $v = VarianProduk::withTrashed()->find($it->varian_id);
                if ($v) {
                    $this->stok->lepasTahan($v, $it->jumlah, $p->id, "Pesanan {$p->nomor_pesanan} {$statusBaru}");
                }
            }
            if ($p->voucher_id) {
                Voucher::where('id', $p->voucher_id)->where('terpakai', '>', 0)->decrement('terpakai');
            }
            $p->update(['status' => $statusBaru]);
            $this->riwayat($p, $statusBaru, $judul);
        });
    }

    public function batalkanOlehPembeli(Pesanan $p): void
    {
        DB::transaction(function () use ($p) {
            $this->kedaluwarsakan($p->id, 'dibatalkan', 'Dibatalkan oleh pembeli');
            Pembayaran::where('pesanan_id', $p->id)->where('status', 'belum_dibayar')->update(['status' => 'gagal']);
        });
    }

    /** Tanyakan status ke Tripay lalu terapkan. */
    public function sinkronDariTripay(Pembayaran $b): void
    {
        if (blank($b->referensi_tripay)) {
            return;
        }
        $d = $this->tripay->detail($b->referensi_tripay);
        $this->terapkan(
            $b,
            strtoupper((string) ($d['status'] ?? '')),
            isset($d['paid_at']) && is_numeric($d['paid_at']) ? (int) $d['paid_at'] : null,
        );
    }

    /** Untuk jadwal: cek ke Tripay dulu (siapa tahu sudah bayar), baru kedaluwarsakan. */
    public function selesaikanKedaluwarsa(Pesanan $p): bool
    {
        $b = $p->pembayaran()->where('status', 'belum_dibayar')->latest('id')->first();

        if ($b) {
            try {
                $this->sinkronDariTripay($b);
            } catch (RuntimeException) {
                // Tripay tak terjangkau: lanjut kedaluwarsakan
            }
            $p->refresh();
            if ($p->status !== 'menunggu_pembayaran') {
                return true;
            }
            $this->terapkan($b->refresh(), 'EXPIRED');

            return true;
        }

        $this->kedaluwarsakan($p->id, 'kedaluwarsa', 'Pesanan kedaluwarsa (batas waktu pembayaran terlewati)');

        return true;
    }

    private function riwayat(Pesanan $p, string $status, string $judul): void
    {
        RiwayatPesanan::create([
            'pesanan_id' => $p->id,
            'jenis' => 'status',
            'status' => $status,
            'judul' => $judul,
            'sumber' => 'sistem',
            'waktu_kejadian' => now(),
        ]);
    }
}
