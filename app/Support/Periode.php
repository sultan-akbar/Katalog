<?php

namespace App\Support;

use Carbon\CarbonImmutable;
use Illuminate\Http\Request;

class Periode
{
    public const MAKS_HARI = 366;

    /** @return array{0: CarbonImmutable, 1: CarbonImmutable} */
    public static function dari(Request $request): array
    {
        $request->validate(['dari' => ['nullable', 'date'], 'sampai' => ['nullable', 'date']]);

        $dari = $request->filled('dari')
            ? CarbonImmutable::parse($request->input('dari'))->startOfDay()
            : CarbonImmutable::now()->startOfMonth();
        $sampai = $request->filled('sampai')
            ? CarbonImmutable::parse($request->input('sampai'))->endOfDay()
            : CarbonImmutable::now()->endOfDay();

        if ($dari->gt($sampai)) {
            [$dari, $sampai] = [$sampai->startOfDay(), $dari->endOfDay()];
        }
        if (self::jumlahHari($dari, $sampai) > self::MAKS_HARI) {
            $dari = $sampai->subDays(self::MAKS_HARI - 1)->startOfDay();
        }

        return [$dari, $sampai];
    }

    public static function jumlahHari(CarbonImmutable $dari, CarbonImmutable $sampai): int
    {
        return (int) round($dari->startOfDay()->diffInDays($sampai->startOfDay())) + 1;
    }

    /** Daftar titik grafik per hari. $nilai: tgl(Y-m-d) => ['total' => x, 'jumlah' => y] */
    public static function deret(CarbonImmutable $dari, CarbonImmutable $sampai, array $nilai): array
    {
        $n = self::jumlahHari($dari, $sampai);
        $langkah = max(1, (int) ceil($n / 10));
        $hasil = [];

        for ($i = 0; $i < $n; $i++) {
            $d = $dari->startOfDay()->addDays($i)->locale('id');
            $r = $nilai[$d->toDateString()] ?? null;

            $hasil[] = [
                'label' => $n <= 10 ? $d->isoFormat('ddd D') : ($i % $langkah === 0 ? $d->format('j') : ''),
                'tanggal' => $d->isoFormat('D MMM YYYY'),
                'total' => (float) ($r['total'] ?? 0),
                'jumlah' => (int) ($r['jumlah'] ?? 0),
            ];
        }

        return $hasil;
    }

    /** Cegah CSV injection saat dibuka di Excel. */
    public static function aman(mixed $v): mixed
    {
        return is_string($v) && $v !== '' && in_array($v[0], ['=', '+', '-', '@'], true) ? "'".$v : $v;
    }
}
