<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Kategori;
use App\Support\Slug;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Inertia\Inertia;

class KategoriController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return ['can:kategori.kelola'];
    }

    public function index()
    {
        return Inertia::render('admin/kategori/index', [
            'kategori' => Kategori::with('induk:id,nama')->withCount('produk')
                ->orderBy('urutan')->orderBy('nama')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $data = $this->validasi($request);
        $data['slug'] = Slug::unik(Kategori::class, $data['nama']);
        Kategori::create($data);

        return back()->with('success', 'Kategori ditambahkan.');
    }

    public function update(Request $request, Kategori $kategori)
    {
        $data = $this->validasi($request);

        if ($data['induk_id']) {
            abort_if(
                (int) $data['induk_id'] === $kategori->id
                || $kategori->anak()->where('id', $data['induk_id'])->exists(),
                422, 'Induk kategori tidak valid.'
            );
        }
        if ($data['nama'] !== $kategori->nama) {
            $data['slug'] = Slug::unik(Kategori::class, $data['nama'], $kategori->id);
        }
        $kategori->update($data);

        return back()->with('success', 'Kategori diperbarui.');
    }

    public function destroy(Kategori $kategori)
    {
        if ($kategori->produk()->exists() || $kategori->anak()->exists()) {
            return back()->with('error', 'Kategori masih punya produk atau sub-kategori.');
        }
        $kategori->delete();

        return back()->with('success', 'Kategori dihapus.');
    }

    private function validasi(Request $request): array
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:100'],
            'induk_id' => ['nullable', 'exists:kategori,id'],
            'urutan' => ['nullable', 'integer', 'min:0'],
            'aktif' => ['boolean'],
        ]);
        $data['urutan'] = $data['urutan'] ?? 0;
        $data['aktif'] = $request->boolean('aktif');

        return $data;
    }
}
