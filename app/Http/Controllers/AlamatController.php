<?php

namespace App\Http\Controllers;

use App\Models\Alamat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AlamatController extends Controller
{
    private const MAKS = 10;

    public function index(Request $request)
    {
        $u = $request->user();
        $kembali = $request->query('kembali');
        $kembali = is_string($kembali) && preg_match('#^/(?!/)[A-Za-z0-9/_\-]*$#', $kembali) === 1 ? $kembali : null;

        return Inertia::render('toko/alamat', [
            'alamat' => $u->alamat()->orderByDesc('utama')->orderByDesc('id')->get()->map(fn ($a) => $this->petakan($a))->values(),
            'kembali' => $kembali,
            'buka_baru' => $request->boolean('baru'),
            'maks' => self::MAKS,
            'bawaan' => ['nama' => $u->name, 'telepon' => $u->telepon],
        ]);
    }

    public function store(Request $request)
    {
        $u = $request->user();
        if ($u->alamat()->count() >= self::MAKS) {
            return back()->with('error', 'Maksimal '.self::MAKS.' alamat tersimpan.');
        }
        $d = $this->validasi($request);

        DB::transaction(function () use ($u, $d, $request) {
            $utama = ! $u->alamat()->exists() || $request->boolean('utama');
            if ($utama) {
                $u->alamat()->update(['utama' => false]);
            }
            $u->alamat()->create($d + ['utama' => $utama]);
        });

        return back()->with('success', 'Alamat disimpan.');
    }

    public function update(Request $request, Alamat $alamat)
    {
        abort_unless($alamat->pengguna_id === $request->user()->id, 404);
        $d = $this->validasi($request);

        DB::transaction(function () use ($request, $alamat, $d) {
            if ($request->boolean('utama') && ! $alamat->utama) {
                $request->user()->alamat()->update(['utama' => false]);
                $d['utama'] = true;
            }
            $alamat->update($d);
        });

        return back()->with('success', 'Alamat diperbarui.');
    }

    public function utama(Request $request, Alamat $alamat)
    {
        abort_unless($alamat->pengguna_id === $request->user()->id, 404);

        DB::transaction(function () use ($request, $alamat) {
            $request->user()->alamat()->update(['utama' => false]);
            $alamat->update(['utama' => true]);
        });

        return back()->with('success', 'Alamat utama diubah.');
    }

    public function destroy(Request $request, Alamat $alamat)
    {
        abort_unless($alamat->pengguna_id === $request->user()->id, 404);

        DB::transaction(function () use ($request, $alamat) {
            $wasUtama = $alamat->utama;
            $alamat->delete();
            if ($wasUtama) {
                $request->user()->alamat()->latest('id')->first()?->update(['utama' => true]);
            }
        });

        return back()->with('success', 'Alamat dihapus.');
    }

    private function validasi(Request $request): array
    {
        return $request->validate([
            'label' => ['nullable', 'string', 'max:50'],
            'nama_penerima' => ['required', 'string', 'max:100'],
            'telepon' => ['required', 'string', 'max:20', 'regex:/^[0-9+\-\s()]{6,20}$/'],
            'kota_id_ro' => ['required', 'integer', 'min:1'],
            'provinsi' => ['required', 'string', 'max:100'],
            'kota' => ['required', 'string', 'max:100'],
            'kecamatan' => ['nullable', 'string', 'max:100'],
            'kode_pos' => ['nullable', 'string', 'max:10'],
            'alamat_lengkap' => ['required', 'string', 'max:500'],
        ]);
    }

    private function petakan(Alamat $a): array
    {
        return [
            'id' => $a->id, 'label' => $a->label, 'nama_penerima' => $a->nama_penerima, 'telepon' => $a->telepon,
            'provinsi' => $a->provinsi, 'kota' => $a->kota, 'kecamatan' => $a->kecamatan, 'kota_id_ro' => $a->kota_id_ro,
            'kode_pos' => $a->kode_pos, 'alamat_lengkap' => $a->alamat_lengkap, 'utama' => (bool) $a->utama,
        ];
    }
}
