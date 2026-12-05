<?php

namespace App\Http\Controllers;

use App\Models\Alamat;
use App\Models\Pengaturan;
use App\Services\CheckoutService;
use App\Services\TripayService;
use App\Services\VoucherService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use RuntimeException;

class CheckoutController extends Controller
{
    public function tampil(Request $request, TripayService $tripay)
    {
        try {
            $channels = $tripay->channelUntukToko();
            $galat = null;
        } catch (RuntimeException $e) {
            $channels = [];
            $galat = $e->getMessage();
        }

        return Inertia::render('toko/checkout', [
            'alamat' => $request->user()->alamat()->orderByDesc('utama')->orderByDesc('id')->get()->map(fn (Alamat $a) => [
                'id' => $a->id, 'label' => $a->label, 'nama_penerima' => $a->nama_penerima, 'telepon' => $a->telepon,
                'alamat' => trim(implode(', ', array_filter([$a->alamat_lengkap, $a->kecamatan, $a->kota, $a->provinsi]))),
                'kota_id_ro' => $a->kota_id_ro, 'utama' => (bool) $a->utama,
            ])->values(),
            'channels' => $channels,
            'galat_bayar' => $galat,
            'pengiriman' => [
                'ekspedisi' => ! empty((array) Pengaturan::ambil('ekspedisi_aktif', ['jne'])),
                'kurir_toko' => (bool) Pengaturan::ambil('kurir_toko_aktif', true),
                'ambil_di_toko' => (bool) Pengaturan::ambil('ambil_di_toko_aktif', true),
                'alamat_toko' => (string) (((array) Pengaturan::ambil('toko', []))['alamat'] ?? ''),
            ],
            'sandbox' => $tripay->sandbox(),
        ]);
    }

    public function ongkir(Request $request, CheckoutService $svc)
    {
        $alamat = Alamat::where('id', (int) $request->query('alamat_id'))
            ->where('pengguna_id', $request->user()->id)->first();
        if (! $alamat) {
            return response()->json(['galat' => 'Alamat tidak ditemukan.'], 422);
        }

        try {
            return response()->json($svc->opsiPengiriman($alamat, $this->parseItems($request)));
        } catch (RuntimeException $e) {
            return response()->json(['galat' => $e->getMessage()], 422);
        }
    }

    public function voucher(Request $request, CheckoutService $svc, VoucherService $voucher)
    {
        $kode = trim((string) $request->query('kode', ''));
        if ($kode === '' || mb_strlen($kode) > 40) {
            return response()->json(['valid' => false, 'diskon' => 0, 'pesan' => 'Masukkan kode voucher.']);
        }

        try {
            $m = $svc->muatItem($this->parseItems($request));
            $h = $voucher->hitung($kode, $request->user(), $m['subtotal'], max(0, (float) $request->query('ongkir', 0)));

            return response()->json(['valid' => true, 'diskon' => $h['diskon'], 'pesan' => 'Voucher '.$h['voucher']->kode.' dipakai.']);
        } catch (RuntimeException $e) {
            return response()->json(['valid' => false, 'diskon' => 0, 'pesan' => $e->getMessage()]);
        }
    }

    public function simpan(Request $request, CheckoutService $svc)
    {
        $d = $request->validate([
            'alamat_id' => ['required', 'integer'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.varian_id' => ['required', 'integer', 'distinct'],
            'items.*.jumlah' => ['required', 'integer', 'min:1', 'max:99'],
            'metode_kirim' => ['required', Rule::in(['ekspedisi', 'kurir_toko', 'ambil_di_toko'])],
            'ekspedisi_kode' => ['nullable', 'string', 'max:20'],
            'layanan' => ['nullable', 'string', 'max:50'],
            'voucher_kode' => ['nullable', 'string', 'max:40'],
            'metode_bayar' => ['required', 'string', 'max:30'],
            'catatan' => ['nullable', 'string', 'max:500'],
        ]);

        try {
            $pesanan = $svc->buat($request->user(), $d);
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return redirect()->route('pesanan.detail', $pesanan->nomor_pesanan);
    }

    /** "5:2,9:1" -> [[varian_id=>5, jumlah=>2], ...] */
    private function parseItems(Request $request): array
    {
        $s = (string) $request->query('items', '');
        if (preg_match('/^\d+:\d+(,\d+:\d+){0,49}$/', $s) !== 1) {
            throw new RuntimeException('Daftar barang tidak valid.');
        }

        return collect(explode(',', $s))->map(function ($p) {
            [$id, $n] = explode(':', $p);

            return ['varian_id' => (int) $id, 'jumlah' => (int) $n];
        })->all();
    }
}
