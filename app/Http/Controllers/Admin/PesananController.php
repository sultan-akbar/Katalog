<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pesanan;
use App\Models\RiwayatPesanan;
use App\Services\PesananService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use RuntimeException;

class PesananController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('can:pesanan.lihat', only: ['index', 'show']),
            new Middleware('can:pengiriman.kelola', only: ['pengiriman']),
        ];
    }

    public function index(Request $request)
    {
        return $this->daftar($request, false);
    }

    public function pengiriman(Request $request)
    {
        return $this->daftar($request, true);
    }

    private function daftar(Request $request, bool $kirim)
    {
        $request->validate(['dari' => ['nullable', 'date'], 'sampai' => ['nullable', 'date']]);

        $statuses = $request->status ? [$request->status] : ($kirim ? ['diproses', 'dikirim'] : null);

        $pesanan = Pesanan::query()
            ->when($statuses, fn ($b, $s) => $b->whereIn('status', $s))
            ->when($request->q, fn ($b, $v) => $b->where(
                fn ($w) => $w->where('nomor_pesanan', 'like', "%$v%")
                    ->orWhere('nama_penerima', 'like', "%$v%")
                    ->orWhere('nomor_resi', 'like', "%$v%")
            ))
            ->when($request->dari, fn ($b, $v) => $b->where('created_at', '>=', $v.' 00:00:00'))
            ->when($request->sampai, fn ($b, $v) => $b->where('created_at', '<=', $v.' 23:59:59'))
            ->latest('id')
            ->paginate(15)->withQueryString()
            ->through(fn ($p) => [
                'id' => $p->id,
                'nomor_pesanan' => $p->nomor_pesanan,
                'nama_penerima' => $p->nama_penerima,
                'tanggal' => $p->created_at?->format('d/m/Y H:i'),
                'metode_kirim' => $p->metode_kirim,
                'status' => $p->status,
                'status_kirim' => $p->status_kirim,
                'nomor_resi' => $p->nomor_resi,
                'kurir_nama' => $p->kurir_nama,
                'total_bayar' => $p->total_bayar,
            ]);

        $jumlah = Pesanan::selectRaw('status, COUNT(*) as c')->groupBy('status')->pluck('c', 'status')->all();
        $jumlah['semua'] = array_sum($jumlah);

        $tabs = $kirim
            ? [['nilai' => '', 'label' => 'Perlu dikirim'], ['nilai' => 'diproses', 'label' => 'Diproses'],
                ['nilai' => 'dikirim', 'label' => 'Dikirim'], ['nilai' => 'selesai', 'label' => 'Selesai']]
            : [['nilai' => '', 'label' => 'Semua'], ['nilai' => 'menunggu_pembayaran', 'label' => 'Menunggu bayar'],
                ['nilai' => 'dibayar', 'label' => 'Dibayar'], ['nilai' => 'diproses', 'label' => 'Diproses'],
                ['nilai' => 'dikirim', 'label' => 'Dikirim'], ['nilai' => 'selesai', 'label' => 'Selesai'],
                ['nilai' => 'dibatalkan', 'label' => 'Dibatalkan']];

        return Inertia::render('admin/pesanan/index', [
            'pesanan' => $pesanan,
            'filter' => [
                'q' => $request->q ?? '', 'status' => $request->status ?? '',
                'dari' => $request->dari ?? '', 'sampai' => $request->sampai ?? '',
            ],
            'mode' => $kirim ? 'pengiriman' : 'pesanan',
            'judul' => $kirim ? 'Pengiriman' : 'Pesanan',
            'tabs' => $tabs,
            'jumlah' => $jumlah,
        ]);
    }

    public function show(Pesanan $pesanan, PesananService $svc)
    {
        $pesanan->load(['item', 'pembayaran', 'riwayat', 'pengguna:id,name,email,telepon', 'voucher:id,kode']);

        $aksi = collect($svc->aksiTersedia($pesanan))
            ->filter(fn ($a) => Gate::allows($a === 'dikirim' ? 'pengiriman.kelola' : 'pesanan.ubah_status'))
            ->values();

        $fmt = fn ($t) => $t?->format('d/m/Y H:i');

        return Inertia::render('admin/pesanan/show', [
            'pesanan' => [
                'id' => $pesanan->id,
                'nomor_pesanan' => $pesanan->nomor_pesanan,
                'status' => $pesanan->status,
                'subtotal' => $pesanan->subtotal,
                'ongkos_kirim' => $pesanan->ongkos_kirim,
                'potongan_diskon' => $pesanan->potongan_diskon,
                'biaya_pembayaran' => $pesanan->biaya_pembayaran,
                'total_bayar' => $pesanan->total_bayar,
                'voucher' => $pesanan->voucher?->kode,
                'nama_penerima' => $pesanan->nama_penerima,
                'telepon_penerima' => $pesanan->telepon_penerima,
                'alamat_tujuan' => $pesanan->alamat_tujuan,
                'metode_kirim' => $pesanan->metode_kirim,
                'ekspedisi_kode' => $pesanan->ekspedisi_kode,
                'layanan' => $pesanan->layanan,
                'nomor_resi' => $pesanan->nomor_resi,
                'kurir_nama' => $pesanan->kurir_nama,
                'kurir_telepon' => $pesanan->kurir_telepon,
                'total_berat_gram' => $pesanan->total_berat_gram,
                'status_kirim' => $pesanan->status_kirim,
                'lokasi_terakhir' => $pesanan->lokasi_terakhir,
                'foto_bukti_url' => $pesanan->foto_bukti_url,
                'catatan_pembeli' => $pesanan->catatan_pembeli,
                'catatan_admin' => $pesanan->catatan_admin,
                'dibuat' => $fmt($pesanan->created_at),
                'dibayar_pada' => $fmt($pesanan->dibayar_pada),
                'pengguna' => $pesanan->pengguna?->only(['name', 'email', 'telepon']),
                'item' => $pesanan->item->map(fn ($i) => $i->only([
                    'id', 'nama_produk', 'nama_varian', 'sku', 'harga', 'jumlah', 'subtotal',
                ]))->values(),
                'pembayaran' => Gate::allows('pembayaran.lihat')
                    ? $pesanan->pembayaran->map(fn ($b) => [
                        'id' => $b->id, 'nama_metode' => $b->nama_metode ?: $b->kode_metode,
                        'jumlah' => $b->jumlah, 'status' => $b->status, 'kode_bayar' => $b->kode_bayar,
                        'referensi' => $b->referensi_tripay, 'dibayar_pada' => $fmt($b->dibayar_pada),
                    ])->values()
                    : [],
                'riwayat' => $pesanan->riwayat->map(fn ($r) => [
                    'id' => $r->id, 'jenis' => $r->jenis, 'judul' => $r->judul,
                    'keterangan' => $r->keterangan, 'lokasi' => $r->lokasi, 'sumber' => $r->sumber,
                    'waktu' => $fmt($r->waktu_kejadian),
                ])->values(),
            ],
            'aksi' => $aksi,
        ]);
    }

    public function status(Request $request, Pesanan $pesanan, PesananService $svc)
    {
        $d = $request->validate([
            'status' => ['required', Rule::in(['diproses', 'dikirim', 'selesai', 'dibatalkan', 'dikembalikan'])],
            'nomor_resi' => ['nullable', 'string', 'max:60'],
            'kurir_nama' => ['nullable', 'string', 'max:100'],
            'kurir_telepon' => ['nullable', 'string', 'max:20'],
            'catatan' => ['nullable', 'string', 'max:255'],
            'foto_bukti' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ]);

        Gate::authorize($d['status'] === 'dikirim' ? 'pengiriman.kelola' : 'pesanan.ubah_status');

        if ($d['status'] === 'dikirim') {
            if ($pesanan->metode_kirim === 'ekspedisi' && blank($d['nomor_resi'] ?? null)) {
                return back()->withErrors(['nomor_resi' => 'Nomor resi wajib diisi.']);
            }
            if ($pesanan->metode_kirim === 'kurir_toko' && blank($d['kurir_nama'] ?? null)) {
                return back()->withErrors(['kurir_nama' => 'Nama kurir wajib diisi.']);
            }
        }

        if ($request->hasFile('foto_bukti')) {
            $d['foto_bukti_url'] = $request->file('foto_bukti')->store('bukti-kirim', 'public');
        }

        try {
            $svc->ubahStatus($pesanan, $d['status'], $d);
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Status pesanan diperbarui.');
    }

    /** Tambah update pelacakan manual (yang tampil di timeline pembeli). */
    public function lacak(Request $request, Pesanan $pesanan)
    {
        Gate::authorize('pengiriman.kelola');

        $d = $request->validate([
            'judul' => ['required', 'string', 'max:150'],
            'lokasi' => ['nullable', 'string', 'max:150'],
            'keterangan' => ['nullable', 'string', 'max:500'],
            'status_kirim' => ['nullable', Rule::in(['disiapkan', 'dikirim', 'dalam_pengantaran', 'gagal'])],
        ]);

        if (! in_array($pesanan->status, ['diproses', 'dikirim'], true)) {
            return back()->with('error', 'Pelacakan hanya untuk pesanan yang sedang diproses atau dikirim.');
        }

        $update = [];
        if (! empty($d['status_kirim'])) {
            $update['status_kirim'] = $d['status_kirim'];
        }
        if (! empty($d['lokasi'])) {
            $update['lokasi_terakhir'] = $d['lokasi'];
        }
        if ($update) {
            $pesanan->update($update);
        }

        RiwayatPesanan::create([
            'pesanan_id' => $pesanan->id,
            'jenis' => 'pengiriman',
            'status' => $d['status_kirim'] ?: $pesanan->status_kirim,
            'judul' => $d['judul'],
            'keterangan' => $d['keterangan'] ?? null,
            'lokasi' => $d['lokasi'] ?? null,
            'sumber' => 'admin',
            'dibuat_oleh' => auth()->id(),
            'waktu_kejadian' => now(),
        ]);

        return back()->with('success', 'Update pelacakan ditambahkan.');
    }

    public function catatan(Request $request, Pesanan $pesanan)
    {
        Gate::authorize('pesanan.ubah_status');

        $pesanan->update($request->validate(['catatan_admin' => ['nullable', 'string', 'max:500']]));

        return back()->with('success', 'Catatan disimpan.');
    }
}
