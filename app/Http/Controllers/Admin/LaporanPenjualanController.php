<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\Periode;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use App\Support\ExportExcel;

class LaporanPenjualanController extends Controller implements HasMiddleware
{
    private const BERBAYAR = ['dibayar', 'diproses', 'dikirim', 'selesai'];

    public static function middleware(): array
    {
        return ['can:laporan.penjualan'];
    }

    public function index(Request $request)
    {
        [$dari, $sampai] = Periode::dari($request);
        $n = Periode::jumlahHari($dari, $sampai);

        $rows = DB::table('pesanan')
            ->whereIn('status', self::BERBAYAR)
            ->whereBetween('dibayar_pada', [$dari, $sampai])
            ->selectRaw('DATE(dibayar_pada) as tgl, COUNT(*) as jumlah, SUM(subtotal) as kotor,
                SUM(potongan_diskon) as diskon, SUM(ongkos_kirim) as ongkir, SUM(biaya_pembayaran) as biaya,
                SUM(total_bayar) as total, SUM(total_hpp) as hpp')
            ->groupBy('tgl')->get()->keyBy('tgl');

        $total = (float) $rows->sum('total');
        $kotor = (float) $rows->sum('kotor');
        $diskon = (float) $rows->sum('diskon');
        $hpp = (float) $rows->sum('hpp');
        $pesanan = (int) $rows->sum('jumlah');

        $sebelumnya = (float) DB::table('pesanan')
            ->whereIn('status', self::BERBAYAR)
            ->whereBetween('dibayar_pada', [$dari->subDays($n)->startOfDay(), $dari->subSecond()])
            ->sum('total_bayar');

        $harian = collect(range($n - 1, 0))->map(function ($i) use ($dari, $rows) {
            $d = $dari->startOfDay()->addDays($i);
            $r = $rows->get($d->toDateString());
            $k = (float) ($r->kotor ?? 0);
            $dk = (float) ($r->diskon ?? 0);
            $h = (float) ($r->hpp ?? 0);

            return [
                'tanggal' => $d->locale('id')->isoFormat('ddd, D MMM YYYY'),
                'pesanan' => (int) ($r->jumlah ?? 0),
                'kotor' => $k,
                'diskon' => $dk,
                'ongkir' => (float) ($r->ongkir ?? 0),
                'total' => (float) ($r->total ?? 0),
                'hpp' => $h,
                'laba' => $k - $dk - $h,
            ];
        })->all();

        $nilai = $rows->map(fn($r) => ['total' => (float) $r->total, 'jumlah' => (int) $r->jumlah])->all();

        return Inertia::render('admin/laporan/penjualan', [
            'filter' => ['dari' => $dari->toDateString(), 'sampai' => $sampai->toDateString()],
            'ringkasan' => [
                'pesanan' => $pesanan,
                'kotor' => $kotor,
                'diskon' => $diskon,
                'ongkir' => (float) $rows->sum('ongkir'),
                'biaya' => (float) $rows->sum('biaya'),
                'total' => $total,
                'hpp' => $hpp,
                'laba' => $kotor - $diskon - $hpp,
                'rata' => $pesanan > 0 ? $total / $pesanan : 0,
                'tren' => $sebelumnya > 0 ? (int) round(($total - $sebelumnya) / $sebelumnya * 100) : null,
            ],
            'grafik' => Periode::deret($dari, $sampai, $nilai),
            'harian' => $harian,
            'terlaris' => $this->terlaris($dari, $sampai),
            'kategori' => $this->perKategori($dari, $sampai),
        ]);
    }

    public function export(Request $request)
    {
        [$dari, $sampai] = Periode::dari($request);
        $label = ['dibayar' => 'Dibayar', 'diproses' => 'Diproses', 'dikirim' => 'Dikirim', 'selesai' => 'Selesai'];
        $rp = fn(float $n) => 'Rp ' . number_format($n, 0, ',', '.');

        $q = DB::table('pesanan as p')
            ->leftJoin('users as u', 'u.id', '=', 'p.pengguna_id')
            ->whereIn('p.status', self::BERBAYAR)
            ->whereBetween('p.dibayar_pada', [$dari, $sampai])
            ->select(
                'p.dibayar_pada',
                'p.nomor_pesanan',
                'u.name',
                'p.status',
                'p.subtotal',
                'p.potongan_diskon',
                'p.ongkos_kirim',
                'p.biaya_pembayaran',
                'p.total_bayar',
                'p.total_hpp'
            )
            ->orderBy('p.dibayar_pada');

        $baris = [];
        $t = array_fill_keys(['subtotal', 'diskon', 'ongkir', 'biaya', 'total', 'hpp', 'laba'], 0.0);
        foreach ($q->cursor() as $r) {
            $laba = (float) $r->subtotal - (float) $r->potongan_diskon - (float) $r->total_hpp;
            $baris[] = [
                count($baris) + 1,
                CarbonImmutable::parse($r->dibayar_pada)->format('d/m/Y H:i'),
                $r->nomor_pesanan,
                $r->name ?? '-',
                $label[$r->status] ?? $r->status,
                $r->subtotal,
                $r->potongan_diskon,
                $r->ongkos_kirim,
                $r->biaya_pembayaran,
                $r->total_bayar,
                $r->total_hpp,
                $laba,
            ];
            $t['subtotal'] += (float) $r->subtotal;
            $t['diskon'] += (float) $r->potongan_diskon;
            $t['ongkir'] += (float) $r->ongkos_kirim;
            $t['biaya'] += (float) $r->biaya_pembayaran;
            $t['total'] += (float) $r->total_bayar;
            $t['hpp'] += (float) $r->total_hpp;
            $t['laba'] += $laba;
        }

        return ExportExcel::unduh(
            "laporan-penjualan_{$dari->toDateString()}_sd_{$sampai->toDateString()}.xlsx",
            'Laporan Penjualan',
            [
                ['Periode', $dari->format('d/m/Y') . ' - ' . $sampai->format('d/m/Y')],
                ['Jumlah pesanan', (string) count($baris)],
                ['Total penerimaan', $rp($t['total'])],
                ['Laba kotor', $rp($t['laba'])],
                ['Catatan', 'Laba kotor = penjualan produk - diskon - HPP. Ongkir dan biaya pembayaran tidak dihitung sebagai laba.'],
            ],
            [
                ['No', 6, 'tengah'],
                ['Tanggal bayar', 18, 'tengah'],
                ['No. pesanan', 26, 'teks'],
                ['Pembeli', 26, 'teks'],
                ['Status', 13, 'tengah'],
                ['Penjualan produk', 17, 'rupiah'],
                ['Diskon', 14, 'rupiah'],
                ['Ongkir', 14, 'rupiah'],
                ['Biaya pembayaran', 16, 'rupiah'],
                ['Total diterima', 17, 'rupiah'],
                ['HPP', 16, 'rupiah'],
                ['Laba kotor', 16, 'rupiah'],
            ],
            $baris,
            [null, null, 'TOTAL (' . count($baris) . ' pesanan)', null, null, $t['subtotal'], $t['diskon'], $t['ongkir'], $t['biaya'], $t['total'], $t['hpp'], $t['laba']],
        );
    }

    private function terlaris(CarbonImmutable $dari, CarbonImmutable $sampai): array
    {
        return DB::table('item_pesanan as i')
            ->join('pesanan as p', 'p.id', '=', 'i.pesanan_id')
            ->whereIn('p.status', self::BERBAYAR)
            ->whereBetween('p.dibayar_pada', [$dari, $sampai])
            ->selectRaw('i.produk_id, i.nama_produk, SUM(i.jumlah) as qty, SUM(i.subtotal) as omzet,
                SUM(i.subtotal - COALESCE(i.harga_modal, 0) * i.jumlah) as laba')
            ->groupBy('i.produk_id', 'i.nama_produk')
            ->orderByDesc('omzet')->limit(8)->get()
            ->map(fn($r) => [
                'produk_id' => $r->produk_id,
                'nama' => $r->nama_produk,
                'qty' => (int) $r->qty,
                'omzet' => (float) $r->omzet,
                'laba' => (float) $r->laba,
            ])->all();
    }

    private function perKategori(CarbonImmutable $dari, CarbonImmutable $sampai): array
    {
        return DB::table('item_pesanan as i')
            ->join('pesanan as p', 'p.id', '=', 'i.pesanan_id')
            ->leftJoin('kategori as k', 'k.id', '=', 'i.kategori_id')
            ->whereIn('p.status', self::BERBAYAR)
            ->whereBetween('p.dibayar_pada', [$dari, $sampai])
            ->selectRaw("COALESCE(k.nama, 'Tanpa kategori') as nama, SUM(i.jumlah) as qty, SUM(i.subtotal) as omzet")
            ->groupBy('k.id', 'k.nama')
            ->orderByDesc('omzet')->limit(8)->get()
            ->map(fn($r) => ['nama' => $r->nama, 'qty' => (int) $r->qty, 'omzet' => (float) $r->omzet])->all();
    }
}