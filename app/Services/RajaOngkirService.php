<?php

namespace App\Services;

use Carbon\CarbonImmutable;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class RajaOngkirService
{
    public const NAMA = ['jne' => 'JNE', 'jnt' => 'J&T Express', 'sicepat' => 'SiCepat', 'pos' => 'POS Indonesia', 'tiki' => 'TIKI'];

    public function siap(): bool
    {
        return filled(config('services.rajaongkir.key'));
    }

    /** Pelacakan resi hanya aktif jika paket mendukung (Enterprise) dan diaktifkan di .env. */
    public function lacakAktif(): bool
    {
        return $this->siap() && (bool) config('services.rajaongkir.tracking');
    }

    private function http(): PendingRequest
    {
        if (! $this->siap()) {
            throw new RuntimeException('Layanan ongkir belum dikonfigurasi. Hubungi admin toko.');
        }

        return Http::baseUrl(rtrim((string) config('services.rajaongkir.base_url'), '/').'/')
            ->withHeaders(['key' => (string) config('services.rajaongkir.key')])
            ->acceptJson()->timeout(20)->connectTimeout(8);
    }

    private function panggil(callable $fn, string $umum): array
    {
        try {
            $res = $fn();
        } catch (ConnectionException $e) {
            Log::warning('rajaongkir.koneksi', ['pesan' => $e->getMessage()]);
            throw new RuntimeException('Tidak dapat terhubung ke layanan ongkir. Coba lagi sebentar lagi.');
        }

        $json = $res->json();
        $kode = (int) data_get($json, 'meta.code', $res->status());

        if ($res->status() === 429 || $kode === 429) {
            throw new RuntimeException('Layanan ongkir sedang sibuk (batas harian tercapai). Pilih kurir toko atau ambil di toko, atau coba lagi nanti.');
        }
        if (! $res->successful() || ! is_array($json) || $kode >= 400) {
            Log::warning('rajaongkir.galat', ['status' => $res->status(), 'pesan' => data_get($json, 'meta.message')]);
            throw new RuntimeException($umum.(config('app.debug') && data_get($json, 'meta.message') ? ' ('.data_get($json, 'meta.message').')' : ''));
        }

        return $json;
    }

    /** Cari lokasi tujuan (kelurahan/kecamatan). Hasil di-cache 7 hari untuk menghemat kuota. */
    public function cari(string $q): array
    {
        $q = trim((string) preg_replace('/\s+/', ' ', $q));
        if (mb_strlen($q) < 3) {
            return [];
        }

        return Cache::remember('ro.cari.'.md5(mb_strtolower($q)), now()->addDays(7), function () use ($q) {
            $json = $this->panggil(
                fn () => $this->http()->get('destination/domestic-destination', ['search' => $q, 'limit' => 10, 'offset' => 0]),
                'Pencarian lokasi gagal.',
            );

            return collect($json['data'] ?? [])->map(fn ($d) => [
                'id' => (int) ($d['id'] ?? 0),
                'label' => (string) ($d['label'] ?? ''),
                'provinsi' => (string) ($d['province_name'] ?? ''),
                'kota' => (string) ($d['city_name'] ?? ''),
                'kecamatan' => (string) ($d['district_name'] ?? ''),
                'kelurahan' => (string) ($d['subdistrict_name'] ?? ''),
                'kode_pos' => (string) ($d['zip_code'] ?? ''),
            ])->filter(fn ($d) => $d['id'] > 0)->values()->all();
        });
    }

    /**
     * Tarif semua kurir sekaligus dalam 1 request (kode kurir dipisah titik dua).
     * Di-cache 3 jam per kombinasi asal/tujuan/berat/kurir.
     */
    public function tarif(int $asal, int $tujuan, int $beratGram, array $kurir): array
    {
        $kurir = array_values(array_unique(array_map('strtolower', $kurir)));
        sort($kurir);
        $berat = max(1, $beratGram);
        $kunci = "ro.tarif.$asal.$tujuan.$berat.".implode('-', $kurir);

        return Cache::remember($kunci, now()->addHours(3), function () use ($asal, $tujuan, $berat, $kurir) {
            $json = $this->panggil(
                fn () => $this->http()->asForm()->post('calculate/domestic-cost', [
                    'origin' => $asal,
                    'destination' => $tujuan,
                    'weight' => $berat,
                    'courier' => implode(':', $kurir),
                ]),
                'Gagal menghitung ongkos kirim.',
            );

            return collect($json['data'] ?? [])->map(fn ($r) => [
                'kode' => strtolower((string) ($r['code'] ?? '')),
                'nama' => self::NAMA[strtolower((string) ($r['code'] ?? ''))] ?? (string) ($r['name'] ?? ''),
                'layanan' => (string) ($r['service'] ?? ''),
                'deskripsi' => (string) ($r['description'] ?? ''),
                'tarif' => (float) ($r['cost'] ?? $r['price'] ?? 0),
                'etd' => (string) ($r['etd'] ?? ''),
            ])->filter(fn ($r) => $r['tarif'] > 0 && $r['kode'] !== '' && $r['layanan'] !== '')
                ->sortBy('tarif')->values()->all();
        });
    }

    /**
     * DISIAPKAN untuk paket Enterprise (Shipping Delivery). Belum dipakai selama RAJAONGKIR_TRACKING=false.
     * $hpTerakhir = 5 digit terakhir nomor HP penerima (diwajibkan beberapa kurir seperti JNE).
     */
    public function lacak(string $resi, string $kurir, string $hpTerakhir): array
    {
        $json = $this->panggil(
            fn () => $this->http()->asForm()->post(
                'track/waybill?'.http_build_query(['awb' => $resi, 'courier' => $kurir]),
                ['awb' => $resi, 'courier' => $kurir, 'last_phone_number' => $hpTerakhir],
            ),
            'Gagal melacak resi.',
        );
        $d = (array) ($json['data'] ?? []);

        $manifest = collect($d['manifest'] ?? [])->map(function ($m) {
            try {
                $waktu = CarbonImmutable::parse(trim(($m['manifest_date'] ?? '').' '.($m['manifest_time'] ?? '')));
            } catch (\Throwable) {
                return null;
            }

            return [
                'waktu' => $waktu,
                'judul' => (string) ($m['manifest_description'] ?? ''),
                'lokasi' => (string) ($m['city_name'] ?? ''),
            ];
        })->filter(fn ($m) => $m !== null && $m['judul'] !== '')->values()->all();

        return [
            'selesai' => (bool) ($d['delivered'] ?? false),
            'status' => (string) data_get($d, 'delivery_status.status', data_get($d, 'summary.status', '')),
            'manifest' => $manifest,
        ];
    }
}
