<?php

namespace App\Services;

use App\Models\Pesanan;
use App\Models\User;
use App\Models\Voucher;
use RuntimeException;

class VoucherService
{
    /** @return array{voucher: Voucher, diskon: float} */
    public function hitung(string $kode, User $user, float $subtotal, float $ongkir, bool $kunci = false): array
    {
        $q = Voucher::where('kode', strtoupper(trim($kode)));
        if ($kunci) {
            $q->lockForUpdate();
        }
        $v = $q->first();

        if (! $v || ! $v->aktif) {
            throw new RuntimeException('Kode voucher tidak valid.');
        }
        $now = now();
        if ($now->lt($v->berlaku_mulai)) {
            throw new RuntimeException('Voucher ini belum dapat dipakai.');
        }
        if ($now->gt($v->berlaku_sampai)) {
            throw new RuntimeException('Voucher ini sudah kedaluwarsa.');
        }
        if ($v->kuota !== null && $v->terpakai >= $v->kuota) {
            throw new RuntimeException('Kuota voucher ini sudah habis.');
        }
        if ($subtotal < (float) $v->belanja_minimal) {
            throw new RuntimeException('Minimal belanja Rp'.number_format((float) $v->belanja_minimal, 0, ',', '.').' untuk voucher ini.');
        }

        $dipakai = Pesanan::where('pengguna_id', $user->id)->where('voucher_id', $v->id)
            ->whereNotIn('status', ['dibatalkan', 'kedaluwarsa'])->count();
        if ($dipakai >= $v->batas_per_pengguna) {
            throw new RuntimeException('Anda sudah mencapai batas pemakaian voucher ini.');
        }

        $maks = $v->diskon_maksimal !== null ? (float) $v->diskon_maksimal : INF;
        $diskon = match ($v->jenis) {
            'persen' => min($subtotal * (float) $v->nilai / 100, $maks),
            'nominal' => min((float) $v->nilai, $subtotal),
            default => min($ongkir, $maks), // gratis_ongkir
        };

        return ['voucher' => $v, 'diskon' => (float) round(max(0, $diskon))];
    }
}
