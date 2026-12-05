<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProdukRequest;
use App\Models\Kategori;
use App\Models\Produk;
use App\Services\StokService;
use App\Support\Slug;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ProdukController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('can:produk.lihat', only: ['index']),
            new Middleware('can:produk.tambah', only: ['create', 'store']),
            new Middleware('can:produk.ubah', only: ['edit', 'update']),
            new Middleware('can:produk.hapus', only: ['destroy']),
        ];
    }

    public function index(Request $request)
    {
        $produk = Produk::query()
            ->with('kategori:id,nama')
            ->withCount('varian')->withMin('varian', 'harga')->withSum('varian', 'stok')
            ->when($request->q, fn ($q, $v) => $q->where(
                fn ($w) => $w->where('nama', 'like', "%$v%")->orWhere('merek', 'like', "%$v%")
            ))
            ->when($request->kategori, fn ($q, $v) => $q->where('kategori_id', $v))
            ->latest()->paginate(15)->withQueryString();

        return Inertia::render('admin/produk/index', [
            'produk' => $produk,
            'kategori' => Kategori::orderBy('nama')->get(['id', 'nama']),
            'filter' => ['q' => $request->q ?? '', 'kategori' => $request->kategori ?? ''],
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/produk/form', [
            'kategori' => Kategori::where('aktif', true)->orderBy('nama')->get(['id', 'nama']),
            'produk' => null,
        ]);
    }

    public function store(ProdukRequest $request, StokService $stok)
    {
        $data = $request->validated();
        $baru = $request->file('gambar_baru', []);

        DB::transaction(function () use ($data, $request, $baru, $stok) {
            $produk = Produk::create([
                'kategori_id' => $data['kategori_id'],
                'nama' => $data['nama'],
                'slug' => Slug::unik(Produk::class, $data['nama']),
                'merek' => $data['merek'] ?? null,
                'deskripsi' => $data['deskripsi'] ?? null,
                'spesifikasi' => array_filter($data['spesifikasi'] ?? []) ?: null,
                'gambar' => $this->simpanGambar($baru) ?: null,
                'unggulan' => $request->boolean('unggulan'),
                'aktif' => $request->boolean('aktif'),
            ]);
            $this->sinkronVarian($produk, $data['varian'], $stok);
        });

        return redirect()->route('admin.produk.index')->with('success', 'Produk ditambahkan.');
    }

    public function edit(Produk $produk)
    {
        return Inertia::render('admin/produk/form', [
            'kategori' => Kategori::orderBy('nama')->get(['id', 'nama']),
            'produk' => $produk->load('varian'),
        ]);
    }

    public function update(ProdukRequest $request, Produk $produk, StokService $stok)
    {
        $data = $request->validated();
        $existing = $produk->gambar ?? [];
        // hanya boleh mempertahankan gambar yang memang milik produk ini
        $lama = array_values(array_intersect($data['gambar_lama'] ?? [], $existing));
        $baru = $request->file('gambar_baru', []);

        if (count($lama) + count($baru) > 5) {
            throw ValidationException::withMessages(['gambar_baru' => 'Maksimal 5 gambar.']);
        }

        DB::transaction(function () use ($data, $request, $produk, $stok, $lama, $baru, $existing) {
            $nama = $data['nama'];
            $produk->update([
                'kategori_id' => $data['kategori_id'],
                'nama' => $nama,
                'slug' => $nama !== $produk->nama ? Slug::unik(Produk::class, $nama, $produk->id) : $produk->slug,
                'merek' => $data['merek'] ?? null,
                'deskripsi' => $data['deskripsi'] ?? null,
                'spesifikasi' => array_filter($data['spesifikasi'] ?? []) ?: null,
                'gambar' => array_merge($lama, $this->simpanGambar($baru)) ?: null,
                'unggulan' => $request->boolean('unggulan'),
                'aktif' => $request->boolean('aktif'),
            ]);
            $this->sinkronVarian($produk, $data['varian'], $stok);

            Storage::disk('public')->delete(array_diff($existing, $lama));
        });

        return redirect()->route('admin.produk.index')->with('success', 'Produk diperbarui.');
    }

    public function destroy(Produk $produk)
    {
        DB::transaction(function () use ($produk) {
            $produk->varian()->delete(); // soft delete
            $produk->delete();
        });

        return back()->with('success', 'Produk dihapus.');
    }

    private function simpanGambar(array $files): array
    {
        return collect($files)->map(fn ($f) => $f->store('produk', 'public'))->all();
    }

    private function sinkronVarian(Produk $produk, array $rows, StokService $stok): void
    {
        $kirimId = collect($rows)->pluck('id')->filter()->all();
        $produk->varian()->whereNotIn('id', $kirimId)->get()->each->delete();

        foreach ($rows as $row) {
            $payload = Arr::only($row, ['sku', 'nama_warna', 'kode_warna', 'warna_hex', 'label_ukuran',
                'harga', 'harga_coret', 'harga_modal', 'berat_gram', 'stok_minimum']);
            $payload['stok_minimum'] = $payload['stok_minimum'] ?? 5;
            $payload['aktif'] = (bool) ($row['aktif'] ?? true);

            if (! empty($row['id'])) {
                // stok TIDAK diubah di sini; lewat menu Stok (ledger)
                $produk->varian()->findOrFail($row['id'])->update($payload);
            } else {
                $varian = $produk->varian()->create($payload + ['stok' => 0]);
                if ((int) ($row['stok'] ?? 0) > 0) {
                    $stok->catat($varian, 'barang_masuk', (int) $row['stok'], 'Stok awal', null,
                        isset($row['harga_modal']) ? (float) $row['harga_modal'] : null);
                }
            }
        }
    }
}
