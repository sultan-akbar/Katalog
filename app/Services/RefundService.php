<?php

namespace App\Services;

use App\Models\Pembayaran;
use App\Models\Pesanan;
use App\Models\Refund;
use App\Models\RiwayatPesanan;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class RefundService
{
    public const BATAS_JAM = 48; // batas klaim sejak pesanan ditandai diterima

    public const ALASAN = [
        'rusak' => 'Barang rusak / cacat',
        'salah_kirim' => 'Salah kirim (produk, warna, kode warna, atau ukuran tidak sesuai)',
        'kurang' => 'Jumlah barang kurang',
        'bocor' => 'Kemasan bocor / segel rusak',
        'lainnya' => 'Lainnya',
    ];

    public function halangan(Pesanan $p): ?string
    {
        if ($p->refund()->exists()) {
            return 'Klaim untuk pesanan ini sudah pernah diajukan.';
        }
        if (! in_array($p->status, ['dikirim', 'selesai'], true)) {
            return 'Klaim hanya dapat diajukan setelah pesanan dikirim.';
        }
        if ($p->status === 'selesai' && $p->selesai_pada && now()->gt($p->selesai_pada->copy()->addHours(self::BATAS_JAM))) {
            return 'Batas waktu klaim ('.self::BATAS_JAM.' jam sejak pesanan diterima) sudah terlewat.';
        }

        return null;
    }

    /** @param UploadedFile[] $foto */
    public function ajukan(User $u, Pesanan $p, array $d, UploadedFile $video, array $foto): Refund
    {
        if ($h = $this->halangan($p)) {
            throw new RuntimeException($h);
        }

        $item = $p->item()->get()->keyBy('id');
        $baris = [];
        $nominal = 0.0;
        foreach ($d['items'] as $x) {
            $it = $item->get((int) $x['item_id']);
            if (! $it) {
                throw new RuntimeException('Barang yang diklaim tidak ditemukan pada pesanan ini.');
            }
            $n = min((int) $x['jumlah'], (int) $it->jumlah);
            $baris[] = ['item_id' => $it->id, 'nama' => $it->nama_produk, 'varian' => $it->nama_varian, 'jumlah' => $n, 'harga' => (float) $it->harga];
            $nominal += (float) $it->harga * $n;
        }

        $dir = 'refund/'.$p->id;
        $berkas = [];
        try {
            $v = $video->store($dir, 'local');
            $berkas[] = $v;
            $f = [];
            foreach ($foto as $x) {
                $path = $x->store($dir, 'local');
                $f[] = $path;
                $berkas[] = $path;
            }

            return DB::transaction(function () use ($u, $p, $d, $baris, $nominal, $v, $f) {
                $kunci = Pesanan::lockForUpdate()->findOrFail($p->id);
                if ($h = $this->halangan($kunci)) {
                    throw new RuntimeException($h);
                }
                $refund = $d['solusi'] === 'refund';
                $r = Refund::create([
                    'nomor' => 'RF-'.now()->format('Ymd').'-'.Str::upper(Str::random(6)),
                    'pesanan_id' => $p->id, 'pengguna_id' => $u->id,
                    'alasan' => $d['alasan'], 'deskripsi' => $d['deskripsi'], 'item' => $baris,
                    'nominal_diajukan' => $nominal, 'solusi_diminta' => $d['solusi'],
                    'rekening_bank' => $refund ? $d['bank'] : null,
                    'rekening_nomor' => $refund ? $d['rekening_nomor'] : null,
                    'rekening_nama' => $refund ? $d['rekening_nama'] : null,
                    'video' => $v, 'foto' => $f,
                ]);
                $this->riwayat($kunci, 'refund_diajukan', "Klaim {$r->nomor} diajukan", $u->id, 'sistem');

                return $r;
            });
        } catch (Throwable $e) {
            Storage::disk('local')->delete($berkas);
            throw $e instanceof RuntimeException ? $e : new RuntimeException('Gagal menyimpan klaim. Silakan coba lagi.');
        }
    }

    public function setujui(Refund $r, User $admin, string $solusi, ?float $nominal, ?string $catatan): void
    {
        DB::transaction(function () use ($r, $admin, $solusi, $nominal, $catatan) {
            $x = Refund::with('pesanan')->lockForUpdate()->findOrFail($r->id);
            if ($x->status !== 'diajukan') {
                throw new RuntimeException('Klaim ini sudah diproses.');
            }
            if ($solusi === 'refund' && (! $nominal || $nominal <= 0 || $nominal > (float) $x->pesanan->total_bayar)) {
                throw new RuntimeException('Nominal refund harus lebih dari 0 dan tidak melebihi total pesanan.');
            }
            $x->update([
                'status' => 'disetujui', 'solusi_final' => $solusi, 'nominal_disetujui' => $solusi === 'refund' ? $nominal : null,
                'catatan_admin' => $catatan, 'diputus_oleh' => $admin->id, 'diputus_pada' => now(),
            ]);
            $this->riwayat($x->pesanan, 'refund_disetujui',
                "Klaim {$x->nomor} disetujui (".($solusi === 'refund' ? 'pengembalian dana' : 'penukaran barang').')', $admin->id);
        });
    }

    public function tolak(Refund $r, User $admin, string $alasan): void
    {
        DB::transaction(function () use ($r, $admin, $alasan) {
            $x = Refund::with('pesanan')->lockForUpdate()->findOrFail($r->id);
            if ($x->status !== 'diajukan') {
                throw new RuntimeException('Klaim ini sudah diproses.');
            }
            $x->update(['status' => 'ditolak', 'catatan_admin' => $alasan, 'diputus_oleh' => $admin->id, 'diputus_pada' => now()]);
            $this->riwayat($x->pesanan, 'refund_ditolak', "Klaim {$x->nomor} ditolak", $admin->id);
        });
    }

    public function selesaikan(Refund $r, User $admin, ?string $referensi, ?string $catatan): void
    {
        DB::transaction(function () use ($r, $admin, $referensi, $catatan) {
            $x = Refund::with('pesanan.item')->lockForUpdate()->findOrFail($r->id);
            if ($x->status !== 'disetujui') {
                throw new RuntimeException('Hanya klaim yang disetujui yang dapat diselesaikan.');
            }
            if ($x->solusi_final === 'refund' && blank($referensi)) {
                throw new RuntimeException('Isi nomor referensi / bukti pengembalian dana.');
            }
            $x->update([
                'status' => 'selesai', 'referensi_pengembalian' => $referensi,
                'catatan_admin' => $catatan ?: $x->catatan_admin, 'selesai_pada' => now(),
            ]);

            $p = $x->pesanan;
            // refund penuh seluruh barang: pesanan ditandai dikembalikan (keluar dari laporan penjualan)
            if ($x->solusi_final === 'refund' && $this->semuaItem($x, $p) && in_array($p->status, ['dikirim', 'selesai'], true)) {
                $p->update(['status' => 'dikembalikan', 'status_kirim' => 'dikembalikan']);
                Pembayaran::where('pesanan_id', $p->id)->where('status', 'dibayar')->update(['status' => 'dikembalikan']);
            }
            $this->riwayat($p, 'refund_selesai', "Klaim {$x->nomor} selesai", $admin->id);
        });
    }

    private function semuaItem(Refund $r, Pesanan $p): bool
    {
        $klaim = collect($r->item)->keyBy('item_id');

        return $p->item->every(fn ($it) => (int) ($klaim->get($it->id)['jumlah'] ?? 0) >= (int) $it->jumlah);
    }

    private function riwayat(Pesanan $p, string $status, string $judul, int $oleh, string $sumber = 'admin'): void
    {
        RiwayatPesanan::create([
            'pesanan_id' => $p->id, 'jenis' => 'status', 'status' => $status, 'judul' => $judul,
            'sumber' => $sumber, 'dibuat_oleh' => $oleh, 'waktu_kejadian' => now(),
        ]);
    }
}
