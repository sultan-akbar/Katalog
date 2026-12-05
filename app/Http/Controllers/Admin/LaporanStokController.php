<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\VarianProduk;
use App\Support\ExportExcel;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class LaporanStokController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return ['can:laporan.stok'];
    }

    public function index(Request $request)
    {
        [$dari, $sampai] = $this->rentang($request);

        return Inertia::render('admin/laporan/stok', [
            'filter' => [
                'dari' => $dari->toDateString(),
                'sampai' => $sampai->toDateString(),
                'q' => $request->q ?? '',
            ],
            'ringkasan' => DB::table('varian_produk')->whereNull('deleted_at')->where('aktif', 1)
                ->selectRaw('COUNT(*) as varian,
                    COALESCE(SUM(stok),0) as unit,
                    COALESCE(SUM(stok * COALESCE(harga_modal,0)),0) as nilai,
                    COALESCE(SUM(CASE WHEN stok - stok_ditahan <= 0 THEN 1 ELSE 0 END),0) as habis,
                    COALESCE(SUM(CASE WHEN stok - stok_ditahan > 0 AND stok - stok_ditahan <= stok_minimum THEN 1 ELSE 0 END),0) as menipis')
                ->first(),
            'perJenis' => DB::table('mutasi_stok')
                ->whereBetween('dibuat_pada', [$dari, $sampai])
                ->whereNotIn('jenis', ['tahan', 'lepas_tahan'])
                ->selectRaw('jenis, COUNT(*) as kali, SUM(perubahan_jumlah) as total')
                ->groupBy('jenis')->get(),
            'baris' => $this->query($dari, $sampai, $request->q)
                ->paginate(25)->withQueryString()
                ->through(fn ($v) => $this->baris($v)),
        ]);
    }

    public function export(Request $request)
    {
        [$dari, $sampai] = $this->rentang($request);
        $rp = fn (float $n) => 'Rp '.number_format($n, 0, ',', '.');

        $baris = [];
        $t = ['masuk' => 0, 'keluar' => 0, 'sekarang' => 0, 'nilai' => 0.0];
        foreach ($this->query($dari, $sampai, $request->q)->get() as $v) {
            $b = $this->baris($v);
            $baris[] = [
                count($baris) + 1,
                $b['produk'],
                $b['warna'] ?: '-',
                $b['kode_warna'] ?: '-',
                $b['ukuran'] ?: '-',
                $b['sku'],
                $b['awal'],
                $b['masuk'],
                $b['keluar'],
                $b['akhir'],
                $b['sekarang'],
                $b['harga_modal'],
                $b['nilai'],
            ];
            $t['masuk'] += $b['masuk'];
            $t['keluar'] += $b['keluar'];
            $t['sekarang'] += $b['sekarang'];
            $t['nilai'] += $b['nilai'];
        }

        return ExportExcel::unduh(
            "laporan-stok_{$dari->toDateString()}_sd_{$sampai->toDateString()}.xlsx",
            'Laporan Stok',
            [
                ['Periode mutasi', $dari->format('d/m/Y').' - '.$sampai->format('d/m/Y')],
                ['Jumlah varian', (string) count($baris)],
                ['Total unit saat ini', number_format($t['sekarang'], 0, ',', '.')],
                ['Nilai stok (HPP)', $rp($t['nilai'])],
                ['Catatan', 'Stok awal/masuk/keluar/akhir sesuai periode. "Stok sekarang" dan nilai stok per saat laporan diunduh.'],
            ],
            [
                ['No', 6, 'tengah'],
                ['Produk', 34, 'teks'],
                ['Warna', 16, 'teks'],
                ['Kode warna', 14, 'tengah'],
                ['Ukuran', 12, 'tengah'],
                ['SKU', 18, 'teks'],
                ['Stok awal', 11, 'angka'],
                ['Masuk', 10, 'angka'],
                ['Keluar', 10, 'angka'],
                ['Stok akhir', 11, 'angka'],
                ['Stok sekarang', 13, 'angka'],
                ['Harga modal', 16, 'rupiah'],
                ['Nilai stok', 17, 'rupiah'],
            ],
            $baris,
            [null, 'TOTAL', null, null, null, null, null, $t['masuk'], $t['keluar'], null, $t['sekarang'], null, $t['nilai']],
        );
    }

    /** @return array{0: CarbonInterface, 1: CarbonInterface} */
    private function rentang(Request $request): array
    {
        $request->validate(['dari' => ['nullable', 'date'], 'sampai' => ['nullable', 'date']]);

        $dari = $request->dari ? Carbon::parse($request->dari)->startOfDay() : now()->startOfMonth();
        $sampai = $request->sampai ? Carbon::parse($request->sampai)->endOfDay() : now()->endOfDay();

        return $dari->gt($sampai)
            ? [$sampai->startOfDay(), $dari->endOfDay()]
            : [$dari, $sampai];
    }

    private function query(CarbonInterface $dari, CarbonInterface $sampai, ?string $q)
    {
        $mutasi = fn () => DB::table('mutasi_stok')
            ->whereColumn('varian_id', 'varian_produk.id')
            ->whereNotIn('jenis', ['tahan', 'lepas_tahan']);

        return VarianProduk::query()
            ->with('produk:id,nama')
            ->select('varian_produk.*')
            ->selectSub(
                $mutasi()->select('stok_setelah')->where('dibuat_pada', '<', $dari)->orderByDesc('id')->limit(1),
                'stok_awal'
            )
            ->selectSub(
                $mutasi()->whereBetween('dibuat_pada', [$dari, $sampai])->where('perubahan_jumlah', '>', 0)
                    ->selectRaw('COALESCE(SUM(perubahan_jumlah),0)'),
                'masuk'
            )
            ->selectSub(
                $mutasi()->whereBetween('dibuat_pada', [$dari, $sampai])->where('perubahan_jumlah', '<', 0)
                    ->selectRaw('COALESCE(ABS(SUM(perubahan_jumlah)),0)'),
                'keluar'
            )
            ->when($q, fn ($b, $v) => $b->where(
                fn ($w) => $w->where('sku', 'like', "%$v%")
                    ->orWhere('nama_warna', 'like', "%$v%")
                    ->orWhere('kode_warna', 'like', "%$v%")
                    ->orWhereHas('produk', fn ($p) => $p->where('nama', 'like', "%$v%"))
            ))
            ->orderBy('produk_id')->orderBy('id');
    }

    private function baris($v): array
    {
        $awal = (int) ($v->stok_awal ?? 0);
        $masuk = (int) $v->masuk;
        $keluar = (int) $v->keluar;

        return [
            'id' => $v->id,
            'produk' => $v->produk?->nama,
            'varian' => $v->label,
            'warna' => $v->nama_warna,
            'kode_warna' => $v->kode_warna,
            'ukuran' => $v->label_ukuran,
            'sku' => $v->sku,
            'awal' => $awal,
            'masuk' => $masuk,
            'keluar' => $keluar,
            'akhir' => $awal + $masuk - $keluar,
            'sekarang' => $v->stok,
            'harga_modal' => (float) $v->harga_modal,
            'nilai' => (float) $v->harga_modal * $v->stok,
        ];
    }
}
