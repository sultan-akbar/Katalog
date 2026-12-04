<?php

namespace App\Services;

use App\Models\MutasiStok;
use App\Models\VarianProduk;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class StokService
{
    public function catat(
        VarianProduk $varian,
        string $jenis,
        int $perubahan,
        ?string $catatan = null,
        ?int $pesananId = null,
        ?float $hargaModal = null,
    ): MutasiStok {
        return DB::transaction(function () use ($varian, $jenis, $perubahan, $catatan, $pesananId, $hargaModal) {
            return $this->terapkan($this->kunci($varian), $jenis, $perubahan, $catatan, $pesananId, $hargaModal);
        });
    }

    /** Samakan stok sistem dengan hasil hitung fisik. Null = tidak ada selisih. */
    public function opname(VarianProduk $varian, int $hitung, ?string $catatan = null): ?MutasiStok
    {
        return DB::transaction(function () use ($varian, $hitung, $catatan) {
            $v = $this->kunci($varian);
            $selisih = $hitung - $v->stok;

            return $selisih === 0
                ? null
                : $this->terapkan($v, 'opname', $selisih, $catatan ?: 'Stok opname', null, null);
        });
    }

    /** Tahan stok untuk pesanan yang belum dibayar (stok fisik tidak berubah). */
    public function tahan(VarianProduk $varian, int $jumlah, ?int $pesananId = null, ?string $catatan = null): MutasiStok
    {
        return DB::transaction(function () use ($varian, $jumlah, $pesananId, $catatan) {
            $v = $this->kunci($varian);

            if ($v->stok - $v->stok_ditahan < $jumlah) {
                throw new RuntimeException("Stok {$v->sku} tidak mencukupi.");
            }
            $v->update(['stok_ditahan' => $v->stok_ditahan + $jumlah]);

            return $this->mutasi($v, 'tahan', 0, $catatan ?? "Menahan {$jumlah} unit", $pesananId, null);
        });
    }

    public function lepasTahan(VarianProduk $varian, int $jumlah, ?int $pesananId = null, ?string $catatan = null): MutasiStok
    {
        return DB::transaction(function () use ($varian, $jumlah, $pesananId, $catatan) {
            $v = $this->kunci($varian);
            $v->update(['stok_ditahan' => max(0, $v->stok_ditahan - $jumlah)]);

            return $this->mutasi($v, 'lepas_tahan', 0, $catatan ?? "Melepas {$jumlah} unit", $pesananId, null);
        });
    }

    /** Stok keluar karena penjualan. $dariTahan = true bila sebelumnya sudah ditahan. */
    public function jual(VarianProduk $varian, int $jumlah, ?int $pesananId = null, bool $dariTahan = false, ?string $catatan = null): MutasiStok
    {
        return DB::transaction(function () use ($varian, $jumlah, $pesananId, $dariTahan, $catatan) {
            $v = $this->kunci($varian);

            if ($v->stok < $jumlah) {
                throw new RuntimeException("Stok {$v->sku} tidak mencukupi.");
            }

            $update = ['stok' => $v->stok - $jumlah];
            if ($dariTahan) {
                $update['stok_ditahan'] = max(0, $v->stok_ditahan - $jumlah);
            } elseif ($v->stok - $jumlah < $v->stok_ditahan) {
                throw new RuntimeException("Stok {$v->sku} tidak boleh di bawah stok yang ditahan ({$v->stok_ditahan}).");
            }
            $v->update($update);

            return $this->mutasi($v, 'penjualan', -$jumlah, $catatan, $pesananId, null);
        });
    }

    private function kunci(VarianProduk $varian): VarianProduk
    {
        return VarianProduk::withTrashed()->lockForUpdate()->findOrFail($varian->id);
    }

    private function terapkan(VarianProduk $v, string $jenis, int $perubahan, ?string $catatan, ?int $pesananId, ?float $hargaModal): MutasiStok
    {
        $baru = $v->stok + $perubahan;

        if ($baru < 0) {
            throw new RuntimeException("Stok {$v->sku} tidak mencukupi.");
        }
        if ($perubahan < 0 && $jenis !== 'penjualan' && $baru < $v->stok_ditahan) {
            throw new RuntimeException("Stok {$v->sku} tidak boleh di bawah stok yang ditahan pesanan ({$v->stok_ditahan}).");
        }

        $update = ['stok' => $baru];
        if ($jenis === 'barang_masuk' && $hargaModal !== null) {
            $update['harga_modal'] = $hargaModal; // HPP terakhir
        }
        $v->update($update);

        return $this->mutasi($v, $jenis, $perubahan, $catatan, $pesananId, $hargaModal);
    }

    private function mutasi(VarianProduk $v, string $jenis, int $perubahan, ?string $catatan, ?int $pesananId, ?float $hargaModal): MutasiStok
    {
        return MutasiStok::create([
            'varian_id' => $v->id,
            'jenis' => $jenis,
            'perubahan_jumlah' => $perubahan,
            'stok_setelah' => $v->stok,
            'harga_modal_satuan' => $hargaModal,
            'pesanan_id' => $pesananId,
            'catatan' => $catatan,
            'dibuat_oleh' => auth()->id(),
        ]);
    }
}
