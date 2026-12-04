<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MutasiStok;
use App\Models\User;
use App\Models\VarianProduk;
use App\Services\StokService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use RuntimeException;

class StokController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('can:stok.lihat', only: ['index', 'riwayat']),
            new Middleware('can:stok.ubah', only: ['store']),
        ];
    }

    public function index(Request $request)
    {
        $varian = VarianProduk::query()
            ->with('produk:id,nama,gambar')
            ->when($request->q, fn ($q, $v) => $q->where(
                fn ($w) => $w->where('sku', 'like', "%$v%")
                    ->orWhere('nama_warna', 'like', "%$v%")
                    ->orWhere('kode_warna', 'like', "%$v%")
                    ->orWhereHas('produk', fn ($p) => $p->where('nama', 'like', "%$v%"))
            ))
            ->when($request->status === 'menipis', fn ($q) => $q->stokMenipis())
            ->when($request->status === 'habis', fn ($q) => $q->whereRaw('(stok - stok_ditahan) <= 0'))
            ->orderBy('produk_id')->orderBy('id')
            ->paginate(20)->withQueryString()
            ->through(fn ($v) => [
                'id' => $v->id,
                'produk' => $v->produk?->nama,
                'gambar' => $v->produk?->gambar[0] ?? null,
                'varian' => $v->label,
                'sku' => $v->sku,
                'stok' => $v->stok,
                'ditahan' => $v->stok_ditahan,
                'tersedia' => $v->stok_tersedia,
                'minimum' => $v->stok_minimum,
                'harga_modal' => $v->harga_modal,
            ]);

        return Inertia::render('admin/stok/index', [
            'varian' => $varian,
            'filter' => ['q' => $request->q ?? '', 'status' => $request->status ?? ''],
        ]);
    }

    public function store(Request $request, VarianProduk $varian, StokService $stok)
    {
        $d = $request->validate([
            'jenis' => ['required', Rule::in(['barang_masuk', 'retur', 'rusak', 'penyesuaian', 'opname'])],
            'jumlah' => ['required', 'integer', 'between:-100000,100000'],
            'harga_modal' => ['nullable', 'numeric', 'min:0'],
            'catatan' => ['nullable', 'string', 'max:255'],
        ]);

        $jenis = $d['jenis'];
        $jumlah = (int) $d['jumlah'];

        if (in_array($jenis, ['barang_masuk', 'retur', 'rusak']) && $jumlah < 1) {
            return back()->withErrors(['jumlah' => 'Jumlah minimal 1.']);
        }
        if ($jenis === 'opname' && $jumlah < 0) {
            return back()->withErrors(['jumlah' => 'Hasil hitung tidak boleh negatif.']);
        }
        if ($jenis === 'penyesuaian' && $jumlah === 0) {
            return back()->withErrors(['jumlah' => 'Jumlah tidak boleh 0.']);
        }

        try {
            if ($jenis === 'opname') {
                $hasil = $stok->opname($varian, $jumlah, $d['catatan'] ?? null);
                if (! $hasil) {
                    return back()->with('success', 'Stok sudah sesuai, tidak ada perubahan.');
                }
            } else {
                $perubahan = $jenis === 'rusak' ? -$jumlah : $jumlah;
                $stok->catat($varian, $jenis, $perubahan, $d['catatan'] ?? null, null,
                    isset($d['harga_modal']) ? (float) $d['harga_modal'] : null);
            }
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Stok diperbarui.');
    }

    public function riwayat(Request $request)
    {
        $request->validate(['dari' => ['nullable', 'date'], 'sampai' => ['nullable', 'date']]);

        $mutasi = MutasiStok::query()
            ->with('varian:id,produk_id,sku,nama_warna,label_ukuran', 'varian.produk:id,nama')
            ->when($request->jenis, fn ($q, $v) => $q->where('jenis', $v))
            ->when($request->varian, fn ($q, $v) => $q->where('varian_id', $v))
            ->when($request->dari, fn ($q, $v) => $q->where('dibuat_pada', '>=', $v.' 00:00:00'))
            ->when($request->sampai, fn ($q, $v) => $q->where('dibuat_pada', '<=', $v.' 23:59:59'))
            ->latest('id')->paginate(25)->withQueryString();

        $nama = User::whereIn('id', $mutasi->getCollection()->pluck('dibuat_oleh')->filter())->pluck('name', 'id');

        $mutasi->through(fn ($m) => [
            'id' => $m->id,
            'waktu' => $m->dibuat_pada?->format('d/m/Y H:i'),
            'produk' => $m->varian?->produk?->nama,
            'varian' => $m->varian?->label,
            'jenis' => $m->jenis,
            'perubahan' => $m->perubahan_jumlah,
            'setelah' => $m->stok_setelah,
            'catatan' => $m->catatan,
            'oleh' => $nama[$m->dibuat_oleh] ?? 'Sistem',
        ]);

        return Inertia::render('admin/stok/riwayat', [
            'mutasi' => $mutasi,
            'filter' => $request->only(['jenis', 'varian', 'dari', 'sampai']) + ['jenis' => '', 'varian' => '', 'dari' => '', 'sampai' => ''],
        ]);
    }
}
