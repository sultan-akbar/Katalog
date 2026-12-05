<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class TripayService
{
    /** Batas maksimal waktu bayar per channel (menit), sesuai dokumentasi Tripay. */
    private const MAKS_MENIT = [
        'PERMATAVA' => 4320, 'BNIVA' => 1440, 'BRIVA' => 4320, 'MANDIRIVA' => 4320, 'BCAVA' => 4320,
        'MUAMALATVA' => 180, 'CIMBVA' => 4320, 'BSIVA' => 180, 'OCBCVA' => 4320, 'DANAMONVA' => 4320,
        'OTHERBANKVA' => 1440, 'ALFAMART' => 1440, 'INDOMARET' => 4320, 'ALFAMIDI' => 1440, 'OVO' => 4320,
        'QRIS' => 60, 'QRISC' => 1440, 'QRIS2' => 1440, 'DANA' => 60, 'SHOPEEPAY' => 60, 'QRIS_SHOPEEPAY' => 60,
    ];

    public function sandbox(): bool
    {
        return config('services.tripay.mode') !== 'production';
    }

    public function siap(): bool
    {
        return filled(config('services.tripay.api_key'))
            && filled(config('services.tripay.private_key'))
            && filled(config('services.tripay.merchant_code'));
    }

    private function http(): PendingRequest
    {
        if (! $this->siap()) {
            throw new RuntimeException('Pembayaran online belum dikonfigurasi. Hubungi admin toko.');
        }
        $base = $this->sandbox() ? 'https://tripay.co.id/api-sandbox/' : 'https://tripay.co.id/api/';

        return Http::baseUrl($base)->withToken((string) config('services.tripay.api_key'))
            ->acceptJson()->timeout(20)->connectTimeout(8);
    }

    private function kirim(callable $fn, string $umum): array
    {
        try {
            $res = $fn();
        } catch (ConnectionException $e) {
            Log::warning('tripay.koneksi', ['pesan' => $e->getMessage()]);
            throw new RuntimeException('Tidak dapat terhubung ke layanan pembayaran. Coba lagi sebentar lagi.');
        }

        $json = $res->json();
        if (! $res->successful() || ! is_array($json) || ($json['success'] ?? false) !== true) {
            $detail = is_array($json) ? ($json['message'] ?? null) : null;
            Log::warning('tripay.galat', ['status' => $res->status(), 'pesan' => $detail]);
            throw new RuntimeException($umum.(config('app.debug') && $detail ? " ({$detail})" : ''));
        }

        return (array) ($json['data'] ?? []);
    }

    /** Channel aktif di akun merchant (di-cache 30 menit). */
    public function channels(): array
    {
        $kunci = 'tripay.channels.'.($this->sandbox() ? 's' : 'p').'.'.md5((string) config('services.tripay.merchant_code'));

        return Cache::remember($kunci, now()->addMinutes(30), function () {
            $data = $this->kirim(fn () => $this->http()->get('merchant/payment-channel'), 'Gagal memuat metode pembayaran.');

            return collect($data)->filter(fn ($c) => (bool) ($c['active'] ?? false))->values()->all();
        });
    }

    public function channelUntukToko(): array
    {
        return collect($this->channels())->map(fn ($c) => [
            'code' => $c['code'],
            'name' => $c['name'],
            'group' => $c['group'] ?? 'Lainnya',
            'icon' => $c['icon_url'] ?? null,
            'fee_flat' => (float) ($c['fee_customer']['flat'] ?? 0),
            'fee_persen' => (float) ($c['fee_customer']['percent'] ?? 0),
            'min' => (float) ($c['minimum_amount'] ?? 0),
            'max' => (float) ($c['maximum_amount'] ?? 0),
        ])->values()->all();
    }

    public function batasMenit(string $kode, int $jamPengaturan): int
    {
        $maks = self::MAKS_MENIT[strtoupper($kode)] ?? 60; // channel tak dikenal: aman 60 menit

        return max(10, min($jamPengaturan * 60, $maks));
    }

    /** @param array{method:string,merchant_ref:string,amount:int,customer_name:string,customer_email:string,customer_phone:string,item:string,return_url:string,expired_time:int} $p */
    public function buat(array $p): array
    {
        $payload = [
            'method' => $p['method'],
            'merchant_ref' => $p['merchant_ref'],
            'amount' => (int) $p['amount'],
            'customer_name' => $p['customer_name'],
            'customer_email' => $p['customer_email'],
            'customer_phone' => $p['customer_phone'],
            'order_items' => [[
                'sku' => $p['merchant_ref'],
                'name' => $p['item'],
                'price' => (int) $p['amount'],
                'quantity' => 1,
            ]],
            'return_url' => $p['return_url'],
            'expired_time' => (int) $p['expired_time'],
            'signature' => hash_hmac(
                'sha256',
                config('services.tripay.merchant_code').$p['merchant_ref'].(int) $p['amount'],
                (string) config('services.tripay.private_key'),
            ),
        ];
        if (filled($cb = config('services.tripay.callback_url'))) {
            $payload['callback_url'] = $cb;
        }

        return $this->kirim(fn () => $this->http()->asForm()->post('transaction/create', $payload), 'Gagal membuat pembayaran.');
    }

    public function detail(string $reference): array
    {
        return $this->kirim(
            fn () => $this->http()->get('transaction/detail', ['reference' => $reference]),
            'Gagal memeriksa status pembayaran.',
        );
    }

    public function signatureValid(string $body, ?string $header): bool
    {
        if (! filled($header) || ! filled(config('services.tripay.private_key'))) {
            return false;
        }

        return hash_equals(hash_hmac('sha256', $body, (string) config('services.tripay.private_key')), (string) $header);
    }
}
