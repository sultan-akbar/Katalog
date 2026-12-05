<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pengaturan;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PengaturanController extends Controller implements HasMiddleware
{
    private const EKSPEDISI = ['jne', 'jnt', 'sicepat', 'pos', 'tiki'];

    public static function middleware(): array
    {
        return ['can:pengaturan.situs'];
    }

    public function index()
    {
        return Inertia::render('admin/pengaturan/index', [
            'toko' => array_merge(
                ['nama' => config('app.name'), 'logo' => null, 'telepon' => '', 'whatsapp' => '', 'email' => '', 'alamat' => ''],
                (array) Pengaturan::ambil('toko', []),
            ),
            'pengiriman' => [
                'kota_asal_id_ro' => Pengaturan::ambil('kota_asal_id_ro', ''),
                'kota_asal_nama' => Pengaturan::ambil('kota_asal_nama', ''),
                'ekspedisi_aktif' => (array) Pengaturan::ambil('ekspedisi_aktif', self::EKSPEDISI),
                'kurir_toko_aktif' => (bool) Pengaturan::ambil('kurir_toko_aktif', true),
                'ambil_di_toko_aktif' => (bool) Pengaturan::ambil('ambil_di_toko_aktif', true),
                'tarif' => (array) Pengaturan::ambil('tarif_kurir_toko', []),
            ],
            'pembayaran' => ['jam_batas_bayar' => (int) Pengaturan::ambil('jam_batas_bayar', 24)],
            'ekspedisi' => self::EKSPEDISI,
        ]);
    }

    public function toko(Request $request)
    {
        $d = $request->validate([
            'nama' => ['required', 'string', 'max:100'],
            'telepon' => ['nullable', 'string', 'max:20'],
            'whatsapp' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:150'],
            'alamat' => ['nullable', 'string', 'max:500'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'hapus_logo' => ['boolean'],
        ]);

        $lama = (array) Pengaturan::ambil('toko', []);
        $logo = $lama['logo'] ?? null;
        $buang = null;

        if ($request->hasFile('logo')) {
            $buang = $logo;
            $logo = $request->file('logo')->store('tampilan/logo', 'public');
        } elseif ($request->boolean('hapus_logo')) {
            $buang = $logo;
            $logo = null;
        }

        Pengaturan::simpan('toko', [
            'nama' => $d['nama'],
            'telepon' => $d['telepon'] ?? '',
            'whatsapp' => $d['whatsapp'] ?? '',
            'email' => $d['email'] ?? '',
            'alamat' => $d['alamat'] ?? '',
            'logo' => $logo,
        ], 'umum');

        if ($buang && str_starts_with($buang, 'tampilan/')) {
            Storage::disk('public')->delete($buang);
        }

        return back()->with('success', 'Informasi toko disimpan.');
    }

    public function pengiriman(Request $request)
    {
        $d = $request->validate([
            'kota_asal_id_ro' => ['nullable', 'integer', 'min:1'],
            'kota_asal_nama' => ['nullable', 'string', 'max:100'],
            'ekspedisi_aktif' => ['nullable', 'array'],
            'ekspedisi_aktif.*' => [Rule::in(self::EKSPEDISI)],
            'kurir_toko_aktif' => ['boolean'],
            'ambil_di_toko_aktif' => ['boolean'],
            'tarif' => ['nullable', 'array', 'max:80'],
            'tarif.*.nama_zona' => ['required', 'string', 'max:100'],
            'tarif.*.kota_id_ro' => ['nullable', 'integer', 'min:1'],
            'tarif.*.tarif_dasar' => ['required', 'numeric', 'min:0'],
            'tarif.*.tarif_per_kg' => ['nullable', 'numeric', 'min:0'],
            'tarif.*.berat_gratis_gram' => ['nullable', 'integer', 'min:0'],
            'tarif.*.gratis_ongkir_minimal' => ['nullable', 'numeric', 'min:0'],
            'tarif.*.estimasi' => ['nullable', 'string', 'max:50'],
            'tarif.*.aktif' => ['boolean'],
        ]);

        Pengaturan::simpan('kota_asal_id_ro', $d['kota_asal_id_ro'] ?? null, 'pengiriman');
        Pengaturan::simpan('kota_asal_nama', $d['kota_asal_nama'] ?? '', 'pengiriman');
        Pengaturan::simpan('ekspedisi_aktif', array_values(array_unique($d['ekspedisi_aktif'] ?? [])), 'pengiriman');
        Pengaturan::simpan('kurir_toko_aktif', $request->boolean('kurir_toko_aktif'), 'pengiriman');
        Pengaturan::simpan('ambil_di_toko_aktif', $request->boolean('ambil_di_toko_aktif'), 'pengiriman');
        Pengaturan::simpan('tarif_kurir_toko', collect($d['tarif'] ?? [])->map(fn ($t) => [
            'nama_zona' => $t['nama_zona'],
            'kota_id_ro' => isset($t['kota_id_ro']) ? (int) $t['kota_id_ro'] : null,
            'tarif_dasar' => (float) $t['tarif_dasar'],
            'tarif_per_kg' => (float) ($t['tarif_per_kg'] ?? 0),
            'berat_gratis_gram' => (int) ($t['berat_gratis_gram'] ?? 0),
            'gratis_ongkir_minimal' => isset($t['gratis_ongkir_minimal']) ? (float) $t['gratis_ongkir_minimal'] : null,
            'estimasi' => $t['estimasi'] ?? null,
            'aktif' => (bool) ($t['aktif'] ?? true),
        ])->values()->all(), 'pengiriman');

        return back()->with('success', 'Pengaturan pengiriman disimpan.');
    }

    public function pembayaran(Request $request)
    {
        $d = $request->validate(['jam_batas_bayar' => ['required', 'integer', 'between:1,168']]);

        Pengaturan::simpan('jam_batas_bayar', (int) $d['jam_batas_bayar'], 'pembayaran');

        return back()->with('success', 'Pengaturan pembayaran disimpan.');
    }
}
