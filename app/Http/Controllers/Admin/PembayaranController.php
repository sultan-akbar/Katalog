<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\ExportExcel;
use App\Support\Periode;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PembayaranController extends Controller implements HasMiddleware
{
    private const STATUS = ['belum_dibayar', 'dibayar', 'kedaluwarsa', 'gagal', 'dikembalikan'];

    public static function middleware(): array
    {
        return ['can:pembayaran.lihat'];
    }

    public function index(Request $request)
    {
        [$dari, $sampai] = Periode::dari($request);
        $this->validasi($request);

        $bayar = fn () => DB::table('pembayaran')->where('status', 'dibayar')->whereBetween('dibayar_pada', [$dari, $sampai]);
        $bersih = 'COALESCE(jumlah_diterima, jumlah - biaya_merchant)';

        $ring = $bayar()->selectRaw("COUNT(*) as trx, COALESCE(SUM(jumlah),0) as kotor,
            COALESCE(SUM(biaya_merchant),0) as fee_merchant, COALESCE(SUM(biaya_pelanggan),0) as fee_pelanggan,
            COALESCE(SUM($bersih),0) as bersih")->first();

        $perMetode = $bayar()
            ->selectRaw("kode_metode, MAX(nama_metode) as nama, COUNT(*) as trx, SUM(jumlah) as kotor,
                SUM(biaya_merchant) as fee, SUM($bersih) as bersih")
            ->groupBy('kode_metode')->orderByDesc('kotor')->get()
            ->map(fn ($r) => [
                'kode' => $r->kode_metode, 'nama' => $r->nama ?: $r->kode_metode, 'trx' => (int) $r->trx,
                'kotor' => (float) $r->kotor, 'fee' => (float) $r->fee, 'bersih' => (float) $r->bersih,
            ])->all();

        $harian = $bayar()->selectRaw('DATE(dibayar_pada) as tgl, COUNT(*) as trx, SUM(jumlah) as total')
            ->groupBy('tgl')->get()
            ->mapWithKeys(fn ($r) => [$r->tgl => ['total' => (float) $r->total, 'jumlah' => (int) $r->trx]])->all();

        $status = $this->rentang(DB::table('pembayaran as b'), $dari, $sampai)
            ->selectRaw('b.status, COUNT(*) as c')->groupBy('b.status')->pluck('c', 'status')->all();

        $daftar = $this->daftar($request, $dari, $sampai)
            ->orderByRaw('COALESCE(b.dibayar_pada, b.created_at) DESC')->orderByDesc('b.id')
            ->paginate(15)->withQueryString()
            ->through(fn ($r) => [
                'id' => $r->id,
                'pesanan_id' => $r->pesanan_id,
                'nomor_pesanan' => $r->nomor_pesanan,
                'referensi' => $r->referensi_tripay,
                'metode' => $r->nama_metode ?: $r->kode_metode,
                'jumlah' => (float) $r->jumlah,
                'fee' => (float) $r->biaya_merchant,
                'diterima' => $r->jumlah_diterima !== null ? (float) $r->jumlah_diterima : null,
                'status' => $r->status,
                'waktu' => CarbonImmutable::parse($r->dibayar_pada ?? $r->created_at)->format('d/m/Y H:i'),
            ]);

        return Inertia::render('admin/pembayaran/index', [
            'filter' => [
                'dari' => $dari->toDateString(), 'sampai' => $sampai->toDateString(),
                'status' => $request->input('status', ''), 'metode' => $request->input('metode', ''),
                'q' => $request->input('q', ''),
            ],
            'ringkasan' => [
                'trx' => (int) $ring->trx, 'kotor' => (float) $ring->kotor,
                'fee_merchant' => (float) $ring->fee_merchant, 'fee_pelanggan' => (float) $ring->fee_pelanggan,
                'bersih' => (float) $ring->bersih,
            ],
            'status' => $status,
            'perMetode' => $perMetode,
            'grafik' => Periode::deret($dari, $sampai, $harian),
            'metodeOpsi' => DB::table('pembayaran')->distinct()->orderBy('kode_metode')->pluck('kode_metode'),
            'pembayaran' => $daftar,
        ]);
    }

    public function export(Request $request)
    {
        [$dari, $sampai] = Periode::dari($request);
        $this->validasi($request);
        $label = ['belum_dibayar' => 'Belum dibayar', 'dibayar' => 'Dibayar', 'kedaluwarsa' => 'Kedaluwarsa', 'gagal' => 'Gagal', 'dikembalikan' => 'Dikembalikan'];
        $rp = fn (float $n) => 'Rp '.number_format($n, 0, ',', '.');

        $q = $this->daftar($request, $dari, $sampai)
            ->orderByRaw('COALESCE(b.dibayar_pada, b.created_at) ASC')->orderBy('b.id');

        $baris = [];
        $berhasil = 0;
        $t = ['jumlah' => 0.0, 'fee_m' => 0.0, 'fee_p' => 0.0, 'bersih' => 0.0];
        foreach ($q->cursor() as $r) {
            $bersih = $r->jumlah_diterima !== null ? (float) $r->jumlah_diterima : (float) $r->jumlah - (float) $r->biaya_merchant;
            $baris[] = [
                count($baris) + 1, CarbonImmutable::parse($r->dibayar_pada ?? $r->created_at)->format('d/m/Y H:i'),
                $r->nomor_pesanan, $r->referensi_tripay ?? '-', $r->nama_metode ?: $r->kode_metode,
                $r->jumlah, $r->biaya_merchant, $r->biaya_pelanggan, $bersih, $label[$r->status] ?? $r->status,
            ];
            if ($r->status === 'dibayar') {
                $berhasil++;
                $t['jumlah'] += (float) $r->jumlah;
                $t['fee_m'] += (float) $r->biaya_merchant;
                $t['fee_p'] += (float) $r->biaya_pelanggan;
                $t['bersih'] += $bersih;
            }
        }

        $info = [
            ['Periode', $dari->format('d/m/Y').' - '.$sampai->format('d/m/Y')],
            ['Transaksi berhasil', $berhasil.' dari '.count($baris).' transaksi'],
            ['Total dibayar pembeli', $rp($t['jumlah'])],
            ['Diterima bersih', $rp($t['bersih'])],
        ];
        if ($request->filled('status')) {
            $info[] = ['Filter status', $label[$request->input('status')] ?? $request->input('status')];
        }
        if ($request->filled('metode')) {
            $info[] = ['Filter metode', (string) $request->input('metode')];
        }
        $info[] = ['Catatan', 'Baris TOTAL hanya menghitung transaksi berstatus Dibayar.'];

        return ExportExcel::unduh(
            "laporan-pembayaran_{$dari->toDateString()}_sd_{$sampai->toDateString()}.xlsx",
            'Laporan Pembayaran',
            $info,
            [
                ['No', 6, 'tengah'], ['Tanggal', 18, 'tengah'], ['No. pesanan', 26, 'teks'], ['Referensi Tripay', 22, 'teks'],
                ['Metode', 24, 'teks'], ['Jumlah', 16, 'rupiah'], ['Fee merchant', 15, 'rupiah'], ['Fee pelanggan', 15, 'rupiah'],
                ['Diterima bersih', 17, 'rupiah'], ['Status', 15, 'tengah'],
            ],
            $baris,
            [null, null, 'TOTAL DIBAYAR ('.$berhasil.' transaksi)', null, null, $t['jumlah'], $t['fee_m'], $t['fee_p'], $t['bersih'], null],
        );
    }

    private function validasi(Request $request): void
    {
        $request->validate([
            'status' => ['nullable', Rule::in(self::STATUS)],
            'metode' => ['nullable', 'string', 'max:30'],
            'q' => ['nullable', 'string', 'max:100'],
        ]);
    }

    /** Transaksi dihitung pada tanggal bayar; yang belum dibayar pada tanggal dibuat. */
    private function rentang($query, CarbonImmutable $dari, CarbonImmutable $sampai)
    {
        return $query->where(function ($w) use ($dari, $sampai) {
            $w->whereBetween('b.dibayar_pada', [$dari, $sampai])
                ->orWhere(fn ($x) => $x->whereNull('b.dibayar_pada')->whereBetween('b.created_at', [$dari, $sampai]));
        });
    }

    private function daftar(Request $request, CarbonImmutable $dari, CarbonImmutable $sampai)
    {
        $q = DB::table('pembayaran as b')
            ->join('pesanan as p', 'p.id', '=', 'b.pesanan_id')
            ->select('b.id', 'b.pesanan_id', 'p.nomor_pesanan', 'b.merchant_ref', 'b.referensi_tripay', 'b.kode_metode',
                'b.nama_metode', 'b.jumlah', 'b.biaya_merchant', 'b.biaya_pelanggan', 'b.jumlah_diterima',
                'b.status', 'b.dibayar_pada', 'b.created_at');

        return $this->rentang($q, $dari, $sampai)
            ->when($request->input('status'), fn ($b, $v) => $b->where('b.status', $v))
            ->when($request->input('metode'), fn ($b, $v) => $b->where('b.kode_metode', $v))
            ->when($request->input('q'), fn ($b, $v) => $b->where(
                fn ($w) => $w->where('b.merchant_ref', 'like', "%$v%")
                    ->orWhere('b.referensi_tripay', 'like', "%$v%")
                    ->orWhere('p.nomor_pesanan', 'like', "%$v%")
            ));
    }
}
