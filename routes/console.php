<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Schedule::command('pesanan:kedaluwarsa')->everyMinute()->withoutOverlapping();
Schedule::command('pesanan:lacak')->everyThirtyMinutes()->withoutOverlapping()
    ->when(fn () => (bool) config('services.rajaongkir.tracking'));

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');
