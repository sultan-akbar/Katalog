<?php

namespace App\Console\Commands;

use App\Models\Pesanan;
use App\Services\PelacakanService;
use Illuminate\Console\Command;

class LacakPesanan extends Command
{
    protected $signature = 'pesanan:lacak';

    protected $description = 'Perbarui pelacakan resi pesanan yang sedang dikirim (hanya jika RAJAONGKIR_TRACKING=true)';

    public function handle(PelacakanService $svc): int
    {
        $n = 0;
        Pesanan::where('status', 'dikirim')->where('metode_kirim', 'ekspedisi')->whereNotNull('nomor_resi')
            ->orderBy('id')->limit(50)->get()
            ->each(function (Pesanan $p) use ($svc, &$n) {
                try {
                    $n += $svc->sinkron($p);
                } catch (\Throwable $e) {
                    report($e);
                }
            });

        $this->info("{$n} pembaruan pelacakan.");

        return self::SUCCESS;
    }
}
