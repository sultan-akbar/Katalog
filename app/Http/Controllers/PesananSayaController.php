<?php

namespace App\Http\Controllers;

use App\Models\Pembayaran;
use App\Models\Pesanan;
use App\Models\RiwayatPesanan;
use App\Services\PelacakanService;
use App\Services\PembayaranService;
use App\Services\RajaOngkirService;
use App\Services\TripayService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use RuntimeException;
use App\Services\RefundService;

class PesananSayaController extends Controller
{
    private const TAB = [
        'belum_bayar' => ['menunggu_pembayaran'],
        'diproses' => ['dibayar', 'diproses'],
        'dikirim' => ['dikirim'],
        'selesai' => ['selesai'],
        'batal' => ['dibatalkan', 'kedaluwarsa', 'dikembalikan'],
    ];

    public function index(Request $request)
    {
        $request->validate(['tab' => ['nullable', Rule::in(['semua', ...array_keys(self::TAB)])]]);
        $tab = (string) $request->query('tab', 'semua');
        $uid = $request->user()->id;

        $hasil = Pesanan::where('pengguna_id', $uid)
            ->with(['item' => fn ($q) => $q->orderBy('id'), 'item.varian.produk:id,gambar'])
            ->when($tab !== 'semua', fn ($b) => $b->whereIn('status', self::TAB[$tab]))
            ->latest('id')->simplePaginate(8)->withQueryString();

        $hitung = Pesanan::where('pengguna_id', $uid)->selectRaw('status, COUNT(*) as c')->groupBy('status')->pluck('c', 'status');

        return Inertia::render('toko/pesanan-saya', [
            'pesanan' => $hasil->getCollection()->map(function (Pesanan $p) {
                $it = $p->item->first();
                $gambar = $it?->varian?->produk?->gambar;

                return [
                    'nomor' => $p->nomor_pesanan,
                    'status' => $p->status,
                    'tanggal' => $p->created_at?->locale('id')->isoFormat('D MMM YYYY, HH:mm'),
                    'total' => (float) $p->total_bayar,
                    'jumlah_item' => (int) $p->item->sum('jumlah'),
                    'pertama' => $it ? [
                        'nama' => $it->nama_produk, 'varian' => $it->nama_varian, 'jumlah' => $it->jumlah,
                        'gambar' => is_array($gambar) && ! empty($gambar[0]) ? '/storage/'.$gambar[0] : null,
                    ] : null,
                    'sisa' => max(0, $p->item->count() - 1),
                    'batas' => $p->status === 'menunggu_pembayaran' ? $p->batas_bayar_pada?->toIso8601String() : null,
                ];
            })->values(),
            'tab' => $tab,
            'lanjut' => $hasil->nextPageUrl(),
            'sebelumnya' => $hasil->previousPageUrl(),
            'perlu' => [
                'belum_bayar' => (int) ($hitung['menunggu_pembayaran'] ?? 0),
                'dikirim' => (int) ($hitung['dikirim'] ?? 0),
            ],
        ]);
    }

    public function show(Request $request, string $nomor, RajaOngkirService $ro, TripayService $tripay, RefundService $refund)
    {
        $p = $this->ambil($request, $nomor)->load(['item.varian.produk:id,slug,gambar', 'riwayat']);
        $b = $p->pembayaran()->latest('id')->first();
        $resp = $b ? (array) $b->respon_tripay : [];
        $menunggu = $p->status === 'menunggu_pembayaran' && $b && $b->status === 'belum_dibayar';

        return Inertia::render('toko/pesanan-detail', [
            'pesanan' => [
                'nomor' => $p->nomor_pesanan,
                'status' => $p->status,
                'tanggal' => $p->created_at?->locale('id')->isoFormat('D MMM YYYY, HH:mm'),
                'subtotal' => (float) $p->subtotal,
                'ongkir' => (float) $p->ongkos_kirim,
                'diskon' => (float) $p->potongan_diskon,
                'biaya' => (float) $p->biaya_pembayaran,
                'total' => (float) $p->total_bayar,
                'nama_penerima' => $p->nama_penerima,
                'telepon' => $p->telepon_penerima,
                'alamat' => $p->alamat_tujuan,
                'metode_kirim' => $p->metode_kirim,
                'ekspedisi' => $p->ekspedisi_kode ? strtoupper($p->ekspedisi_kode).($p->layanan ? ' '.$p->layanan : '') : null,
                'resi' => $p->nomor_resi,
                'kurir_nama' => $p->kurir_nama,
                'kurir_telepon' => $p->kurir_telepon,
                'status_kirim' => $p->status_kirim,
                'lokasi_terakhir' => $p->lokasi_terakhir,
                'foto_bukti' => $p->foto_bukti_url ? '/storage/'.$p->foto_bukti_url : null,
                'catatan' => $p->catatan_pembeli,
                'batas' => $menunggu ? $p->batas_bayar_pada?->toIso8601String() : null,
            ],
            'refund' => [
                'ada' => $p->refund !== null, 
                'status' => $p->refund?->status, 
                'bisa' => $refund->halangan($p) === null
            ],
            'item' => $p->item->map(function ($it) {
                $g = $it->varian?->produk?->gambar;

                return [
                    'varian_id' => $it->varian_id, 'nama' => $it->nama_produk, 'varian' => $it->nama_varian,
                    'harga' => (float) $it->harga, 'jumlah' => $it->jumlah, 'subtotal' => (float) $it->subtotal,
                    'slug' => $it->varian?->produk?->slug,
                    'gambar' => is_array($g) && ! empty($g[0]) ? '/storage/'.$g[0] : null,
                ];
            })->values(),
            'pembayaran' => $menunggu ? [
                'metode' => $b->nama_metode ?: $b->kode_metode,
                'jumlah' => (float) $b->jumlah,
                'kode_bayar' => $b->kode_bayar,
                'qr_url' => $b->url_qr,
                'pay_url' => $resp['pay_url'] ?? null,
                'checkout_url' => $b->url_checkout,
                'instruksi' => collect($resp['instructions'] ?? [])->map(fn ($g) => [
                    'judul' => (string) ($g['title'] ?? ''),
                    'langkah' => collect($g['steps'] ?? [])
                        ->map(fn ($s) => strip_tags(str_replace(['<b>', '</b>'], '**', (string) $s)))->values()->all(),
                ])->values()->all(),
            ] : null,
            'riwayat' => $p->riwayat->map(fn (RiwayatPesanan $r) => [
                'id' => $r->id, 'jenis' => $r->jenis, 'judul' => $r->judul, 'keterangan' => $r->keterangan,
                'lokasi' => $r->lokasi, 'waktu' => $r->waktu_kejadian?->locale('id')->isoFormat('D MMM YYYY, HH:mm'),
            ])->values(),
            'bisa_batal' => $menunggu,
            'bisa_selesai' => $p->status === 'dikirim',
            'lacak' => [
                'aktif' => $ro->lacakAktif(),
                'bisa' => $ro->lacakAktif() && $p->metode_kirim === 'ekspedisi' && filled($p->nomor_resi) && $p->status === 'dikirim',
            ],
            'sandbox' => $tripay->sandbox(),
        ]);
    }

    /** Dipanggil berkala oleh halaman pesanan (polling). Sesekali menanyakan status ke Tripay. */
    public function status(Request $request, string $nomor, PembayaranService $svc)
    {
        $p = $this->ambil($request, $nomor);
        $b = $p->pembayaran()->latest('id')->first();

        if ($b && $b->status === 'belum_dibayar' && $p->status === 'menunggu_pembayaran' && Cache::add("sinkron.bayar.{$b->id}", 1, 15)) {
            try {
                $svc->sinkronDariTripay($b);
            } catch (RuntimeException) {
                // abaikan, coba lagi pada polling berikutnya
            }
            $p->refresh();
            $b->refresh();
        }

        return response()->json(['status' => $p->status, 'bayar' => $b?->status]);
    }

    public function cekPembayaran(Request $request, string $nomor, PembayaranService $svc)
    {
        $p = $this->ambil($request, $nomor);
        $b = $p->pembayaran()->latest('id')->first();
        if (! $b) {
            return back()->with('error', 'Data pembayaran tidak ditemukan.');
        }

        try {
            $svc->sinkronDariTripay($b);
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }
        $p->refresh();

        return back()->with('success', $p->status === 'menunggu_pembayaran'
            ? 'Pembayaran belum kami terima. Jika baru saja membayar, tunggu sebentar lalu cek lagi.'
            : 'Status pesanan diperbarui.');
    }

    public function batalkan(Request $request, string $nomor, PembayaranService $svc)
    {
        $p = $this->ambil($request, $nomor);
        if ($p->status !== 'menunggu_pembayaran') {
            return back()->with('error', 'Pesanan ini tidak dapat dibatalkan.');
        }

        // pastikan belum dibayar
        if ($b = $p->pembayaran()->where('status', 'belum_dibayar')->latest('id')->first()) {
            try {
                $svc->sinkronDariTripay($b);
            } catch (RuntimeException) {
                // lanjutkan pembatalan
            }
            $p->refresh();
        }
        if ($p->status !== 'menunggu_pembayaran') {
            return back()->with('error', 'Pembayaran sudah kami terima, pesanan tidak dapat dibatalkan.');
        }

        $svc->batalkanOlehPembeli($p);

        return back()->with('success', 'Pesanan dibatalkan.');
    }

    public function selesai(Request $request, string $nomor)
    {
        $p = $this->ambil($request, $nomor);

        $ok = DB::transaction(function () use ($p, $request) {
            $x = Pesanan::lockForUpdate()->find($p->id);
            if (! $x || $x->status !== 'dikirim') {
                return false;
            }
            $x->update(['status' => 'selesai', 'status_kirim' => 'terkirim', 'selesai_pada' => now()]);
            RiwayatPesanan::create([
                'pesanan_id' => $x->id, 'jenis' => 'status', 'status' => 'selesai', 'judul' => 'Pesanan diterima pembeli',
                'sumber' => 'sistem', 'dibuat_oleh' => $request->user()->id, 'waktu_kejadian' => now(),
            ]);

            return true;
        });

        return back()->with($ok ? 'success' : 'error', $ok ? 'Terima kasih! Pesanan ditandai selesai.' : 'Status pesanan tidak dapat diubah.');
    }

    public function lacak(Request $request, string $nomor, PelacakanService $svc)
    {
        $p = $this->ambil($request, $nomor);
        if (! Cache::add("lacak.pesanan.{$p->id}", 1, 300)) {
            return back()->with('error', 'Pelacakan baru saja diperbarui. Coba lagi beberapa menit lagi.');
        }

        try {
            $baru = $svc->sinkron($p);
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', $baru > 0 ? "Ada {$baru} pembaruan pelacakan." : 'Belum ada pembaruan pelacakan.');
    }

    private function ambil(Request $request, string $nomor): Pesanan
    {
        abort_unless(preg_match('/^[A-Za-z0-9\-]{5,40}$/', $nomor) === 1, 404);

        return Pesanan::where('nomor_pesanan', $nomor)->where('pengguna_id', $request->user()->id)->firstOrFail();
    }
}