<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pesanan;
use App\Models\VarianProduk;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class DashboardController extends Controller
{
    private const BERBAYAR = ['dibayar', 'diproses', 'dikirim', 'selesai'];

    public function __invoke()
    {
        $uang = Gate::allows('laporan.penjualan');
        $hariIni = $uang ? $this->omzet(today()->startOfDay(), today()->endOfDay()) : null;
        $kemarin = $uang ? $this->omzet(today()->subDay()->startOfDay(), today()->subDay()->endOfDay()) : null;

        return Inertia::render('admin/dashboard', [
            'stat' => [
                'omzet_hari_ini' => $hariIni,
                'tren' => $uang && $kemarin > 0 ? round(($hariIni - $kemarin) / $kemarin * 100) : null,
                'pesanan_hari_ini' => $uang
                    ? Pesanan::whereIn('status', self::BERBAYAR)->whereDate('dibayar_pada', today())->count() : null,
                'perlu_diproses' => Pesanan::where('status', 'dibayar')->count(),
                'menunggu_bayar' => Pesanan::where('status', 'menunggu_pembayaran')->count(),
                'stok_menipis' => VarianProduk::stokMenipis()->count(),
            ],
            'grafik' => $uang ? $this->grafik() : [],
            'terlaris' => $uang ? $this->terlaris() : [],
            'terbaru' => Pesanan::latest()->limit(6)
                ->get(['id', 'nomor_pesanan', 'nama_penerima', 'total_bayar', 'status', 'created_at']),
            'stokMenipis' => VarianProduk::stokMenipis()->with('produk:id,nama')
                ->orderByRaw('(stok - stok_ditahan) asc')->limit(5)->get()
                ->map(fn ($v) => [
                    'id' => $v->id,
                    'produk' => $v->produk?->nama,
                    'varian' => $v->label,
                    'tersedia' => $v->stok_tersedia,
                    'minimum' => $v->stok_minimum,
                ]),
        ]);
    }

    private function omzet($awal, $akhir): float
    {
        return (float) Pesanan::whereIn('status', self::BERBAYAR)
            ->whereBetween('dibayar_pada', [$awal, $akhir])->sum('total_bayar');
    }

    private function grafik(): array
    {
        $mulai = today()->subDays(6);
        $rows = Pesanan::whereIn('status', self::BERBAYAR)
            ->where('dibayar_pada', '>=', $mulai->copy()->startOfDay())
            ->selectRaw('DATE(dibayar_pada) as tgl, SUM(total_bayar) as total, COUNT(*) as jumlah')
            ->groupBy('tgl')->get()->keyBy('tgl');

        return collect(range(0, 6))->map(function ($i) use ($mulai, $rows) {
            $d = $mulai->copy()->addDays($i);
            $r = $rows->get($d->toDateString());

            return [
                'tanggal' => $d->isoFormat('D MMM'),
                'label' => $d->locale('id')->isoFormat('ddd'),
                'total' => (float) ($r->total ?? 0),
                'jumlah' => (int) ($r->jumlah ?? 0),
            ];
        })->all();
    }

    private function terlaris(): array
    {
        return DB::table('item_pesanan')
            ->join('pesanan', 'pesanan.id', '=', 'item_pesanan.pesanan_id')
            ->whereIn('pesanan.status', self::BERBAYAR)
            ->where('pesanan.dibayar_pada', '>=', now()->subDays(30))
            ->selectRaw('item_pesanan.produk_id, item_pesanan.nama_produk, SUM(item_pesanan.jumlah) as qty, SUM(item_pesanan.subtotal) as omzet')
            ->groupBy('item_pesanan.produk_id', 'item_pesanan.nama_produk')
            ->orderByDesc('qty')->limit(5)->get()->all();
    }
}
