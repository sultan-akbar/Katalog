<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pengaturan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class TampilanController extends Controller
{
    private const URL_AMAN = '/^(\/(?!\/)|https?:\/\/)/';

    private const URL_FOOTER = '/^(\/(?!\/)|https?:\/\/|mailto:|tel:)/';

    private const SLUG = '/^[a-z0-9]+(?:-[a-z0-9]+)*$/';

    private const PLATFORM = ['instagram', 'facebook', 'tiktok', 'whatsapp', 'youtube', 'x', 'shopee', 'tokopedia'];

    public function index()
    {
        $izin = [
            'slide' => Gate::allows('tampilan.banner'),
            'footer' => Gate::allows('tampilan.footer'),
            'halaman' => Gate::allows('halaman.kelola'),
        ];
        abort_unless(in_array(true, $izin, true), 403);

        return Inertia::render('admin/tampilan/index', [
            'izin' => $izin,
            'slide' => $izin['slide'] ? $this->dataSlide() : [],
            'footer' => $izin['footer'] ? $this->dataFooter() : null,
            'halaman' => $izin['halaman'] ? $this->dataHalaman() : [],
        ]);
    }

    public function simpanSlide(Request $request)
    {
        Gate::authorize('tampilan.banner');

        $gambar = ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'];
        $request->validate([
            'slide' => ['nullable', 'array', 'max:8'],
            'slide.*.judul' => ['nullable', 'string', 'max:150'],
            'slide.*.subjudul' => ['nullable', 'string', 'max:255'],
            'slide.*.url' => ['nullable', 'string', 'max:255', 'regex:'.self::URL_AMAN],
            'slide.*.teks_tombol' => ['nullable', 'string', 'max:50'],
            'slide.*.aktif' => ['boolean'],
            'slide.*.tayang_mulai' => ['nullable', 'date'],
            'slide.*.tayang_sampai' => ['nullable', 'date'],
            'slide.*.gambar_desktop' => ['nullable', 'string', 'max:255'],
            'slide.*.gambar_mobile' => ['nullable', 'string', 'max:255'],
            'slide.*.gambar_desktop_file' => $gambar,
            'slide.*.gambar_mobile_file' => $gambar,
        ]);

        $lama = (array) Pengaturan::ambil('slide_beranda', []);
        // hanya gambar milik slide yang sekarang boleh dipertahankan
        $dimiliki = collect($lama)
            ->flatMap(fn ($s) => [$s['gambar_desktop'] ?? null, $s['gambar_mobile'] ?? null])
            ->filter()->values()->all();

        $rows = (array) $request->input('slide', []);
        $galat = [];
        foreach ($rows as $i => $row) {
            $ada = $request->hasFile("slide.$i.gambar_desktop_file")
                || in_array($row['gambar_desktop'] ?? null, $dimiliki, true);
            if (! $ada) {
                $galat["slide.$i.gambar_desktop"] = 'Gambar desktop wajib diisi.';
            }
            if (! empty($row['tayang_mulai']) && ! empty($row['tayang_sampai']) && $row['tayang_sampai'] < $row['tayang_mulai']) {
                $galat["slide.$i.tayang_sampai"] = 'Tanggal selesai harus setelah tanggal mulai.';
            }
        }
        if ($galat) {
            throw ValidationException::withMessages($galat);
        }

        $baru = [];
        foreach ($rows as $i => $row) {
            $path = [];
            foreach (['desktop', 'mobile'] as $jenis) {
                $lamaPath = $row["gambar_$jenis"] ?? null;
                $path[$jenis] = $request->hasFile("slide.$i.gambar_{$jenis}_file")
                    ? $request->file("slide.$i.gambar_{$jenis}_file")->store('tampilan/slide', 'public')
                    : (in_array($lamaPath, $dimiliki, true) ? $lamaPath : null);
            }

            $baru[] = [
                'judul' => $row['judul'] ?? null,
                'subjudul' => $row['subjudul'] ?? null,
                'gambar_desktop' => $path['desktop'],
                'gambar_mobile' => $path['mobile'],
                'url' => $row['url'] ?? null,
                'teks_tombol' => $row['teks_tombol'] ?? null,
                'aktif' => filter_var($row['aktif'] ?? true, FILTER_VALIDATE_BOOLEAN),
                'tayang_mulai' => $row['tayang_mulai'] ?? null,
                'tayang_sampai' => $row['tayang_sampai'] ?? null,
            ];
        }

        Pengaturan::simpan('slide_beranda', $baru, 'tampilan');

        $dipakai = collect($baru)->flatMap(fn ($s) => [$s['gambar_desktop'], $s['gambar_mobile']])->filter()->all();
        $buang = array_filter(array_diff($dimiliki, $dipakai), fn ($p) => str_starts_with($p, 'tampilan/'));
        Storage::disk('public')->delete(array_values($buang));

        return back()->with('success', 'Slide beranda disimpan.');
    }

    public function simpanFooter(Request $request)
    {
        Gate::authorize('tampilan.footer');

        $d = $request->validate([
            'tentang' => ['nullable', 'string', 'max:500'],
            'hak_cipta' => ['nullable', 'string', 'max:150'],
            'kolom' => ['nullable', 'array', 'max:4'],
            'kolom.*.judul' => ['required', 'string', 'max:60'],
            'kolom.*.tautan' => ['nullable', 'array', 'max:8'],
            'kolom.*.tautan.*.label' => ['required', 'string', 'max:80'],
            'kolom.*.tautan.*.url' => ['required', 'string', 'max:255', 'regex:'.self::URL_FOOTER],
            'sosial' => ['nullable', 'array', 'max:8'],
            'sosial.*.platform' => ['required', Rule::in(self::PLATFORM)],
            'sosial.*.url' => ['required', 'url:http,https', 'max:255'],
            'sosial.*.aktif' => ['boolean'],
        ]);

        Pengaturan::simpan('footer', [
            'tentang' => $d['tentang'] ?? '',
            'hak_cipta' => $d['hak_cipta'] ?? '',
            'kolom' => collect($d['kolom'] ?? [])->map(fn ($k) => [
                'judul' => $k['judul'],
                'tautan' => array_values($k['tautan'] ?? []),
            ])->values()->all(),
            'sosial' => collect($d['sosial'] ?? [])->map(fn ($s) => [
                'platform' => $s['platform'],
                'url' => $s['url'],
                'aktif' => (bool) ($s['aktif'] ?? true),
            ])->values()->all(),
        ], 'footer');

        return back()->with('success', 'Footer disimpan.');
    }

    public function simpanHalaman(Request $request)
    {
        Gate::authorize('halaman.kelola');

        $d = $request->validate([
            'slug' => ['required', 'string', 'max:60', 'regex:'.self::SLUG],
            'judul' => ['required', 'string', 'max:150'],
            'isi' => ['nullable', 'string', 'max:20000'], // teks biasa, paragraf dipisah baris kosong
            'judul_seo' => ['nullable', 'string', 'max:200'],
            'deskripsi_seo' => ['nullable', 'string', 'max:300'],
            'aktif' => ['boolean'],
            'baru' => ['boolean'],
        ]);

        $kunci = 'halaman.'.$d['slug'];
        $ada = Pengaturan::whereKey($kunci)->exists();

        if ($request->boolean('baru') && $ada) {
            throw ValidationException::withMessages(['slug' => 'Slug sudah dipakai halaman lain.']);
        }
        abort_if(! $request->boolean('baru') && ! $ada, 404);

        Pengaturan::simpan($kunci, [
            'judul' => $d['judul'],
            'isi' => $d['isi'] ?? '',
            'judul_seo' => $d['judul_seo'] ?? '',
            'deskripsi_seo' => $d['deskripsi_seo'] ?? '',
            'aktif' => $request->boolean('aktif'),
        ], 'halaman');

        return back()->with('success', 'Halaman disimpan.');
    }

    public function hapusHalaman(string $slug)
    {
        Gate::authorize('halaman.kelola');
        abort_unless(preg_match(self::SLUG, $slug) === 1, 404);

        Pengaturan::where('kunci', 'halaman.'.$slug)->where('kelompok', 'halaman')->delete();
        Cache::forget("pengaturan.halaman.$slug");

        return back()->with('success', 'Halaman dihapus.');
    }

    private function dataSlide(): array
    {
        return collect((array) Pengaturan::ambil('slide_beranda', []))->map(fn ($s) => [
            'judul' => $s['judul'] ?? '',
            'subjudul' => $s['subjudul'] ?? '',
            'gambar_desktop' => $s['gambar_desktop'] ?? null,
            'gambar_mobile' => $s['gambar_mobile'] ?? null,
            'url' => $s['url'] ?? '',
            'teks_tombol' => $s['teks_tombol'] ?? '',
            'aktif' => (bool) ($s['aktif'] ?? true),
            'tayang_mulai' => $s['tayang_mulai'] ?? '',
            'tayang_sampai' => $s['tayang_sampai'] ?? '',
        ])->values()->all();
    }

    private function dataFooter(): array
    {
        $f = (array) Pengaturan::ambil('footer', []);

        return [
            'tentang' => $f['tentang'] ?? '',
            'hak_cipta' => $f['hak_cipta'] ?? '© '.date('Y').' '.config('app.name'),
            'kolom' => array_values((array) ($f['kolom'] ?? [])),
            'sosial' => array_values((array) ($f['sosial'] ?? [])),
        ];
    }

    private function dataHalaman(): array
    {
        return Pengaturan::where('kelompok', 'halaman')->orderBy('kunci')->get()->map(function ($p) {
            $n = (array) $p->nilai;

            return [
                'slug' => Str::after($p->kunci, 'halaman.'),
                'judul' => $n['judul'] ?? '',
                'isi' => $n['isi'] ?? '',
                'judul_seo' => $n['judul_seo'] ?? '',
                'deskripsi_seo' => $n['deskripsi_seo'] ?? '',
                'aktif' => (bool) ($n['aktif'] ?? true),
            ];
        })->all();
    }
}
