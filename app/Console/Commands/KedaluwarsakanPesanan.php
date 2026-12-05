<?php

namespace App\Console\Commands;

use App\Models\Pesanan;
use App\Services\PembayaranService;
use Illuminate\Console\Command;

class KedaluwarsakanPesanan extends Command
{
    protected $signature = 'pesanan:kedaluwarsa';

    protected $description = 'Sinkronkan lalu kedaluwarsakan pesanan yang belum dibayar melewati batas waktu';

    public function handle(PembayaranService $svc): int
    {
        $n = 0;
        Pesanan::where('status', 'menunggu_pembayaran')->where('batas_bayar_pada', '<', now())
            ->orderBy('id')->limit(100)->get()
            ->each(function (Pesanan $p) use ($svc, &$n) {
                try {
                    $svc->selesaikanKedaluwarsa($p) && $n++;
                } catch (\Throwable $e) {
                    report($e);
                }
            });

        $this->info("{$n} pesanan diproses.");

        return self::SUCCESS;
    }
}
