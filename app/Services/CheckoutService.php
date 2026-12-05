<?php

namespace App\Services;

use App\Models\Alamat;
use App\Models\ItemPesanan;
use App\Models\Pembayaran;
use App\Models\Pengaturan;
use App\Models\Pesanan;
use App\Models\RiwayatPesanan;
use App\Models\User;
use App\Models\VarianProduk;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class CheckoutService
{
    public function __construct(
        private StokService $stok,
        private RajaOngkirService $ro,
        private VoucherService $voucher,
        private TripayService $tripay,
        private PembayaranService $pembayaran,
    ) {}

    /** Muat barang dari database (harga & stok SELALU dari server). */
    public function muatItem(array $items, bool $kunci = false): array
    {
        $gabung = [];
        foreach ($items as $it) {
            $id = (int) ($it['varian_id'] ?? 0);
            $n = (int) ($it['jumlah'] ?? 0);
            if ($id > 0 && $n > 0) {
                $gabung[$id] = min(99, ($gabung[$id] ?? 0) + $n);
            }
        }
        if (! $gabung) {
            throw new RuntimeException('Tidak ada barang yang dipilih.');
        }
        ksort($gabung);

        $q = VarianProduk::with('produk')->whereIn('id', array_keys($gabung))->orderBy('id');
        if ($kunci) {
            $q->lockForUpdate();
        }
        $varian = $q->get()->keyBy('id');

        $baris = [];
        $subtotal = 0.0;
        $berat = 0;
        $hpp = 0.0;
        foreach ($gabung as $id => $jumlah) {
            $v = $varian->get($id);
            if (! $v || ! $v->aktif || ! $v->produk || ! $v->produk->aktif) {
                throw new RuntimeException('Ada barang yang sudah tidak tersedia. Periksa kembali keranjang Anda.');
            }
            $tersedia = $v->stok - $v->stok_ditahan;
            if ($tersedia < $jumlah) {
                throw new RuntimeException("Stok {$v->produk->nama} tidak mencukupi (tersisa ".max(0, $tersedia).').');
            }
            $harga = (float) $v->harga;
            $baris[] = ['varian' => $v, 'jumlah' => $jumlah, 'harga' => $harga, 'subtotal' => $harga * $jumlah];
            $subtotal += $harga * $jumlah;
            $berat += (int) $v->berat_gram * $jumlah;
            $hpp += (float) $v->harga_modal * $jumlah;
        }

        return ['baris' => $baris, 'subtotal' => $subtotal, 'berat' => $berat, 'hpp' => $hpp];
    }

    /** Opsi pengiriman yang tersedia untuk alamat + barang (dipakai halaman checkout). */
    public function opsiPengiriman(Alamat $alamat, array $items): array
    {
        $m = $this->muatItem($items);
        $hasil = [
            'berat' => $m['berat'], 'subtotal' => $m['subtotal'],
            'ekspedisi' => [], 'ekspedisi_galat' => null, 'kurir_toko' => null, 'ambil_di_toko' => null,
        ];

        $aktif = $this->ekspedisiAktif();
        if ($aktif) {
            try {
                $hasil['ekspedisi'] = $this->tarifEkspedisi($alamat, $m['berat'], $aktif);
            } catch (RuntimeException $e) {
                $hasil['ekspedisi_galat'] = $e->getMessage();
            }
        }

        if ((bool) Pengaturan::ambil('kurir_toko_aktif', true)) {
            $z = $this->hitungKurirToko($alamat, $m['subtotal'], $m['berat']);
            $hasil['kurir_toko'] = $z
                ? ['tersedia' => true, 'tarif' => $z['ongkir'], 'estimasi' => $z['estimasi'], 'zona' => $z['zona']]
                : ['tersedia' => false, 'tarif' => 0, 'estimasi' => null, 'zona' => null];
        }
        if ((bool) Pengaturan::ambil('ambil_di_toko_aktif', true)) {
            $hasil['ambil_di_toko'] = ['tersedia' => true, 'alamat' => $this->alamatToko()];
        }

        return $hasil;
    }

    public function buat(User $user, array $d): Pesanan
    {
        $alamat = Alamat::where('id', $d['alamat_id'])->where('pengguna_id', $user->id)->first();
        if (! $alamat) {
            throw new RuntimeException('Alamat pengiriman tidak ditemukan.');
        }
        $channel = collect($this->tripay->channels())->firstWhere('code', $d['metode_bayar']);
        if (! $channel) {
            throw new RuntimeException('Metode pembayaran tidak tersedia. Pilih metode lain.');
        }

        $jam = max(1, (int) Pengaturan::ambil('jam_batas_bayar', 24));
        $menit = $this->tripay->batasMenit($channel['code'], $jam);

        [$pesanan, $tagihan] = DB::transaction(function () use ($user, $d, $alamat, $channel, $menit) {
            $m = $this->muatItem($d['items'], true);
            $kirim = $this->hitungOngkir($d['metode_kirim'], $d['ekspedisi_kode'] ?? null, $d['layanan'] ?? null, $alamat, $m['subtotal'], $m['berat']);

            $diskon = 0.0;
            $voucherId = null;
            if (filled($d['voucher_kode'] ?? null)) {
                $h = $this->voucher->hitung($d['voucher_kode'], $user, $m['subtotal'], $kirim['ongkir'], true);
                $diskon = $h['diskon'];
                $voucherId = $h['voucher']->id;
                $h['voucher']->increment('terpakai');
            }

            $tagihan = $m['subtotal'] + $kirim['ongkir'] - $diskon;
            $min = (float) ($channel['minimum_amount'] ?? 0);
            $maks = (float) ($channel['maximum_amount'] ?? 0);
            if ($tagihan < $min) {
                throw new RuntimeException("Total pembayaran minimal {$this->rp($min)} untuk {$channel['name']}. Pilih metode lain.");
            }
            if ($maks > 0 && $tagihan > $maks) {
                throw new RuntimeException("Total pembayaran maksimal {$this->rp($maks)} untuk {$channel['name']}. Pilih metode lain.");
            }

            $nomor = $this->nomorBaru();
            $pesanan = Pesanan::create([
                'nomor_pesanan' => $nomor,
                'pengguna_id' => $user->id,
                'status' => 'menunggu_pembayaran',
                'subtotal' => $m['subtotal'],
                'ongkos_kirim' => $kirim['ongkir'],
                'potongan_diskon' => $diskon,
                'biaya_pembayaran' => 0,
                'total_bayar' => $tagihan,
                'total_hpp' => $m['hpp'],
                'voucher_id' => $voucherId,
                'nama_penerima' => $alamat->nama_penerima,
                'telepon_penerima' => $alamat->telepon,
                'alamat_tujuan' => $d['metode_kirim'] === 'ambil_di_toko'
                    ? 'Ambil di toko: '.$this->alamatToko()
                    : $this->teksAlamat($alamat),
                'kota_tujuan_id_ro' => $alamat->kota_id_ro,
                'metode_kirim' => $d['metode_kirim'],
                'ekspedisi_kode' => $kirim['ekspedisi_kode'],
                'layanan' => $kirim['layanan'],
                'total_berat_gram' => $m['berat'],
                'status_kirim' => 'menunggu',
                'catatan_pembeli' => $d['catatan'] ?? null,
                'batas_bayar_pada' => now()->addMinutes($menit),
            ]);

            foreach ($m['baris'] as $b) {
                /** @var VarianProduk $v */
                $v = $b['varian'];
                ItemPesanan::create([
                    'pesanan_id' => $pesanan->id,
                    'varian_id' => $v->id,
                    'produk_id' => $v->produk_id,
                    'kategori_id' => $v->produk->kategori_id,
                    'nama_produk' => $v->produk->nama,
                    'nama_varian' => $v->label,
                    'sku' => $v->sku,
                    'harga' => $b['harga'],
                    'harga_modal' => $v->harga_modal,
                    'jumlah' => $b['jumlah'],
                    'subtotal' => $b['subtotal'],
                ]);
                $this->stok->tahan($v, $b['jumlah'], $pesanan->id, "Pesanan {$nomor}");
            }

            RiwayatPesanan::create([
                'pesanan_id' => $pesanan->id, 'jenis' => 'status', 'status' => 'menunggu_pembayaran',
                'judul' => 'Pesanan dibuat', 'sumber' => 'sistem', 'dibuat_oleh' => $user->id, 'waktu_kejadian' => now(),
            ]);

            return [$pesanan, $tagihan];
        });

        // Panggil Tripay di luar transaksi database (HTTP lambat jangan menahan kunci stok)
        try {
            $this->buatPembayaran($pesanan, $user, $alamat, $channel, (int) round($tagihan), $menit);
        } catch (Throwable $e) {
            $this->pembayaran->kedaluwarsakan($pesanan->id, 'dibatalkan', 'Dibatalkan otomatis: gagal membuat pembayaran');
            throw $e instanceof RuntimeException ? $e : new RuntimeException('Gagal membuat pembayaran. Silakan coba lagi.');
        }

        return $pesanan->fresh();
    }

    private function buatPembayaran(Pesanan $pesanan, User $user, Alamat $alamat, array $channel, int $tagihan, int $menit): void
    {
        $r = $this->tripay->buat([
            'method' => $channel['code'],
            'merchant_ref' => $pesanan->nomor_pesanan,
            'amount' => $tagihan,
            'customer_name' => $alamat->nama_penerima ?: $user->name,
            'customer_email' => $user->email,
            'customer_phone' => preg_replace('/\D+/', '', (string) $alamat->telepon),
            'item' => 'Pesanan '.$pesanan->nomor_pesanan,
            'return_url' => route('pesanan.detail', $pesanan->nomor_pesanan),
            'expired_time' => now()->addMinutes($menit)->timestamp,
        ]);

        $total = (int) ($r['amount'] ?? $tagihan); // total yang harus dibayar pembeli
        $batas = isset($r['expired_time']) ? now()->setTimestamp((int) $r['expired_time']) : now()->addMinutes($menit);

        DB::transaction(function () use ($pesanan, $r, $total, $tagihan, $batas) {
            Pembayaran::create([
                'pesanan_id' => $pesanan->id,
                'merchant_ref' => $pesanan->nomor_pesanan,
                'referensi_tripay' => $r['reference'] ?? null,
                'kode_metode' => (string) ($r['payment_method'] ?? ''),
                'nama_metode' => $r['payment_name'] ?? null,
                'jumlah' => $total,
                'biaya_merchant' => (float) ($r['fee_merchant'] ?? 0),
                'biaya_pelanggan' => (float) ($r['fee_customer'] ?? 0),
                'jumlah_diterima' => isset($r['amount_received']) ? (float) $r['amount_received'] : null,
                'kode_bayar' => isset($r['pay_code']) ? (string) $r['pay_code'] : null,
                'url_checkout' => $r['checkout_url'] ?? null,
                'url_qr' => $r['qr_url'] ?? null,
                'status' => 'belum_dibayar',
                'batas_bayar_pada' => $batas,
                'respon_tripay' => [
                    'pay_url' => $r['pay_url'] ?? null,
                    'qr_string' => $r['qr_string'] ?? null,
                    'instructions' => $r['instructions'] ?? [],
                ],
            ]);
            $pesanan->update([
                'biaya_pembayaran' => max(0, $total - $tagihan),
                'total_bayar' => $total,
                'batas_bayar_pada' => $batas,
            ]);
        });
    }

    // ------------------------------------------------------------ pengiriman

    private function ekspedisiAktif(): array
    {
        return array_values(array_intersect(
            array_keys(RajaOngkirService::NAMA),
            array_map('strtolower', (array) Pengaturan::ambil('ekspedisi_aktif', array_keys(RajaOngkirService::NAMA))),
        ));
    }

    private function tarifEkspedisi(Alamat $alamat, int $berat, array $kurir): array
    {
        $asal = (int) Pengaturan::ambil('kota_asal_id_ro', 0);
        if ($asal < 1) {
            throw new RuntimeException('Pengiriman ekspedisi belum tersedia (lokasi asal toko belum diatur).');
        }
        if ((int) $alamat->kota_id_ro < 1) {
            throw new RuntimeException('Alamat ini belum memiliki lokasi pengiriman. Perbarui alamat Anda.');
        }

        return $this->ro->tarif($asal, (int) $alamat->kota_id_ro, $berat, $kurir);
    }

    private function hitungOngkir(string $metode, ?string $kode, ?string $layanan, Alamat $alamat, float $subtotal, int $berat): array
    {
        $dasar = ['ongkir' => 0.0, 'estimasi' => null, 'ekspedisi_kode' => null, 'layanan' => null];

        if ($metode === 'ekspedisi') {
            $aktif = $this->ekspedisiAktif();
            $kode = strtolower((string) $kode);
            if (! in_array($kode, $aktif, true) || blank($layanan)) {
                throw new RuntimeException('Layanan pengiriman tidak valid. Pilih ulang pengiriman.');
            }
            $opsi = collect($this->tarifEkspedisi($alamat, $berat, $aktif))
                ->first(fn ($o) => $o['kode'] === $kode && $o['layanan'] === $layanan);
            if (! $opsi) {
                throw new RuntimeException('Layanan pengiriman tidak lagi tersedia. Pilih ulang pengiriman.');
            }

            return ['ongkir' => (float) $opsi['tarif'], 'estimasi' => $opsi['etd'], 'ekspedisi_kode' => $kode, 'layanan' => $layanan];
        }

        if ($metode === 'kurir_toko') {
            if (! (bool) Pengaturan::ambil('kurir_toko_aktif', true)) {
                throw new RuntimeException('Kurir toko sedang tidak tersedia.');
            }
            $z = $this->hitungKurirToko($alamat, $subtotal, $berat)
                ?? throw new RuntimeException('Kurir toko belum menjangkau alamat ini. Pilih pengiriman lain.');

            return ['ongkir' => $z['ongkir'], 'estimasi' => $z['estimasi']] + $dasar;
        }

        if (! (bool) Pengaturan::ambil('ambil_di_toko_aktif', true)) {
            throw new RuntimeException('Ambil di toko sedang tidak tersedia.');
        }

        return $dasar;
    }

    /**
     * Cocokkan zona kurir toko: (1) ID lokasi persis, (2) nama zona ada di teks alamat
     * (mis. "Cakung", "Jakarta Timur"), (3) zona bernama "Semua"/"Umum".
     */
    private function hitungKurirToko(Alamat $alamat, float $subtotal, int $berat): ?array
    {
        $zona = collect((array) Pengaturan::ambil('tarif_kurir_toko', []))->filter(fn ($z) => (bool) ($z['aktif'] ?? true));
        $teks = Str::lower("{$alamat->kecamatan} {$alamat->kota}");

        $z = $zona->first(fn ($z) => ! empty($z['kota_id_ro']) && (int) $z['kota_id_ro'] === (int) $alamat->kota_id_ro);
        $z ??= $zona->filter(fn ($z) => empty($z['kota_id_ro']) && filled($z['nama_zona'] ?? null)
                && Str::contains($teks, Str::lower(trim($z['nama_zona']))))
            ->sortByDesc(fn ($z) => strlen($z['nama_zona']))->first();
        $z ??= $zona->first(fn ($z) => empty($z['kota_id_ro'])
            && in_array(Str::lower(trim((string) ($z['nama_zona'] ?? ''))), ['semua', 'semua wilayah', 'umum', 'default'], true));

        if (! $z) {
            return null;
        }

        $ongkir = (float) ($z['tarif_dasar'] ?? 0)
            + max(0, (int) ceil(($berat - (int) ($z['berat_gratis_gram'] ?? 0)) / 1000)) * (float) ($z['tarif_per_kg'] ?? 0);
        if (isset($z['gratis_ongkir_minimal']) && $z['gratis_ongkir_minimal'] !== null && $subtotal >= (float) $z['gratis_ongkir_minimal']) {
            $ongkir = 0.0;
        }

        return ['ongkir' => (float) round($ongkir), 'estimasi' => $z['estimasi'] ?? null, 'zona' => $z['nama_zona']];
    }

    // ---------------------------------------------------------------- bantu

    private function alamatToko(): string
    {
        return (string) (((array) Pengaturan::ambil('toko', []))['alamat'] ?? '');
    }

    private function teksAlamat(Alamat $a): string
    {
        return trim(implode(', ', array_filter([$a->alamat_lengkap, $a->kecamatan, $a->kota, $a->provinsi]))
            .($a->kode_pos ? ' '.$a->kode_pos : ''));
    }

    private function nomorBaru(): string
    {
        do {
            $n = 'INV-'.now()->format('Ymd').'-'.strtoupper(Str::random(6));
        } while (Pesanan::where('nomor_pesanan', $n)->exists());

        return $n;
    }

    private function rp(float $n): string
    {
        return 'Rp'.number_format($n, 0, ',', '.');
    }
}
