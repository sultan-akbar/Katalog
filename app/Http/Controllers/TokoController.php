<?php

namespace App\Http\Controllers;

use App\Models\Kategori;
use App\Models\Pengaturan;
use App\Models\Pesanan;
use App\Models\Produk;
use App\Models\VarianProduk;
use App\Models\Voucher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TokoController extends Controller
{
    private const BERBAYAR = ['dibayar', 'diproses', 'dikirim', 'selesai'];

    private const SLUG = '/^[a-z0-9]+(?:-[a-z0-9]+)*$/';

    private const PER_HALAMAN = 12;

    public function beranda()
    {
        $hari = now()->toDateString();

        $slide = collect((array) Pengaturan::ambil('slide_beranda', []))
            ->filter(fn ($s) => ($s['aktif'] ?? true)
                && ! empty($s['gambar_desktop'])
                && (empty($s['tayang_mulai']) || $s['tayang_mulai'] <= $hari)
                && (empty($s['tayang_sampai']) || $s['tayang_sampai'] >= $hari))
            ->map(fn ($s) => [
                'judul' => $s['judul'] ?? null,
                'subjudul' => $s['subjudul'] ?? null,
                'desktop' => '/storage/'.$s['gambar_desktop'],
                'mobile' => ! empty($s['gambar_mobile']) ? '/storage/'.$s['gambar_mobile'] : null,
                'url' => $s['url'] ?? null,
                'tombol' => $s['teks_tombol'] ?? null,
            ])->values()->all();

        $sekarang = now();
        $voucher = Voucher::query()
            ->where('aktif', true)
            ->where('berlaku_mulai', '<=', $sekarang)->where('berlaku_sampai', '>=', $sekarang)
            ->where(fn ($q) => $q->whereNull('kuota')->orWhereColumn('terpakai', '<', 'kuota'))
            ->latest('id')->limit(3)->get()
            ->map(fn ($v) => [
                'kode' => $v->kode,
                'judul' => match ($v->jenis) {
                    'persen' => 'Diskon '.rtrim(rtrim(number_format((float) $v->nilai, 2, ',', '.'), '0'), ',').'%'
                        .($v->diskon_maksimal ? ' (maks. '.$this->rp($v->diskon_maksimal).')' : ''),
                    'nominal' => 'Potongan '.$this->rp($v->nilai),
                    default => 'Gratis ongkir'.($v->diskon_maksimal ? ' (maks. '.$this->rp($v->diskon_maksimal).')' : ''),
                },
                'syarat' => $v->belanja_minimal > 0 ? 'Min. belanja '.$this->rp($v->belanja_minimal) : 'Tanpa minimal belanja',
            ])->all();

        $halaman = (array) Pengaturan::ambil('halaman.tentang-kami', []);
        $tentang = ($halaman && ($halaman['aktif'] ?? true) && filled($halaman['isi'] ?? null))
            ? $this->paragraf($halaman['isi']) : [];

        return Inertia::render('toko/beranda', [
            'slide' => $slide,
            'kategori' => Kategori::where('aktif', true)->whereNull('induk_id')
                ->orderBy('urutan')->orderBy('nama')->limit(12)->get(['id', 'nama', 'slug']),
            'voucher' => $voucher,
            'unggulan' => $this->dasar()->where('produk.unggulan', true)->latest('produk.id')->limit(8)
                ->get()->map(fn ($p) => $this->kartu($p))->all(),
            'terbaru' => $this->dasar()->latest('produk.id')->limit(8)
                ->get()->map(fn ($p) => $this->kartu($p))->all(),
            'tentang' => $tentang,
            'statistik' => [
                'produk' => Produk::where('aktif', true)->count(),
                'kategori' => Kategori::where('aktif', true)->count(),
                'selesai' => Pesanan::where('status', 'selesai')->count(),
            ],
            'layanan' => [
                'ekspedisi' => array_values((array) Pengaturan::ambil('ekspedisi_aktif', ['jne', 'jnt', 'sicepat', 'pos', 'tiki'])),
                'kurir_toko' => (bool) Pengaturan::ambil('kurir_toko_aktif', true),
                'ambil_di_toko' => (bool) Pengaturan::ambil('ambil_di_toko_aktif', true),
            ],
        ]);
    }

    public function shop(Request $request)
    {
        $f = $this->filter($request);
        $hasil = $this->cari($f)->simplePaginate(self::PER_HALAMAN);

        return Inertia::render('toko/shop', [
            'produk' => [
                'data' => $hasil->getCollection()->map(fn ($p) => $this->kartu($p))->values()->all(),
                'lanjut' => $hasil->hasMorePages(),
            ],
            'filter' => $f,
            'kategori' => Kategori::where('aktif', true)->whereNull('induk_id')
                ->orderBy('urutan')->orderBy('nama')->get(['id', 'nama', 'slug']),
        ]);
    }

    /** Muat halaman berikutnya (scroll tak terbatas). */
    public function muat(Request $request): JsonResponse
    {
        $hasil = $this->cari($this->filter($request))->simplePaginate(self::PER_HALAMAN);

        return response()->json([
            'data' => $hasil->getCollection()->map(fn ($p) => $this->kartu($p))->values()->all(),
            'lanjut' => $hasil->hasMorePages(),
        ]);
    }

    public function detail(string $slug)
    {
        abort_unless(preg_match(self::SLUG, $slug) === 1, 404);

        $p = Produk::where('slug', $slug)->where('aktif', true)
            ->with([
                'kategori:id,nama,slug',
                'varian' => fn ($q) => $q->where('aktif', true)->orderBy('harga')->orderBy('id'),
            ])->firstOrFail();
        abort_if($p->varian->isEmpty(), 404);

        $terjual = (int) DB::table('item_pesanan as i')
            ->join('pesanan as pe', 'pe.id', '=', 'i.pesanan_id')
            ->where('i.produk_id', $p->id)->whereIn('pe.status', self::BERBAYAR)->sum('i.jumlah');

        return Inertia::render('toko/produk', [
            'produk' => [
                'id' => $p->id,
                'nama' => $p->nama,
                'slug' => $p->slug,
                'merek' => $p->merek,
                'deskripsi' => $p->deskripsi,
                'spesifikasi' => is_array($p->spesifikasi) ? $p->spesifikasi : null,
                'gambar' => collect($p->gambar ?? [])->map(fn ($g) => '/storage/'.$g)->values()->all(),
                'kategori' => $p->kategori?->only(['nama', 'slug']),
                'terjual' => $terjual,
            ],
            'varian' => $p->varian->map(function ($v) {
                $coret = $v->harga_coret !== null && (float) $v->harga_coret > (float) $v->harga ? (float) $v->harga_coret : null;

                return [
                    'id' => $v->id,
                    'sku' => $v->sku,
                    'warna' => trim(($v->nama_warna ?? '').($v->kode_warna ? ' ('.$v->kode_warna.')' : '')),
                    'hex' => $v->warna_hex,
                    'ukuran' => $v->label_ukuran ?? '',
                    'harga' => (float) $v->harga,
                    'harga_coret' => $coret,
                    'tersedia' => max(0, $v->stok - $v->stok_ditahan),
                    'berat_gram' => $v->berat_gram,
                ];
            })->values()->all(),
            'serupa' => $this->dasar()->where('produk.kategori_id', $p->kategori_id)->where('produk.id', '!=', $p->id)
                ->orderByDesc('terjual')->limit(6)->get()->map(fn ($x) => $this->kartu($x))->all(),
        ]);
    }

    /** Data terbaru isi keranjang (harga & stok diambil dari server). */
    public function keranjangDetail(Request $request): JsonResponse
    {
        $ids = collect(explode(',', (string) $request->query('ids')))
            ->map(fn ($v) => (int) $v)->filter(fn ($v) => $v > 0)->unique()->take(50)->values();

        $items = VarianProduk::with('produk:id,nama,slug,gambar,aktif')
            ->whereIn('id', $ids)->get()
            ->mapWithKeys(fn ($v) => [$v->id => [
                'id' => $v->id,
                'produk' => $v->produk?->nama ?? '-',
                'slug' => $v->produk?->slug,
                'gambar' => ($v->produk && is_array($v->produk->gambar) && ! empty($v->produk->gambar[0]))
                    ? '/storage/'.$v->produk->gambar[0] : null,
                'varian' => $v->label,
                'harga' => (float) $v->harga,
                'harga_coret' => $v->harga_coret !== null && (float) $v->harga_coret > (float) $v->harga ? (float) $v->harga_coret : null,
                'tersedia' => max(0, $v->stok - $v->stok_ditahan),
                'aktif' => (bool) $v->aktif && (bool) ($v->produk?->aktif),
            ]]);

        return response()->json(['items' => $items]);
    }

    public function akun()
    {
        return Inertia::render('toko/akun', [
            'halaman' => Pengaturan::where('kelompok', 'halaman')->orderBy('kunci')->get()
                ->filter(fn ($p) => (array) $p->nilai && (($p->nilai['aktif'] ?? true) === true))
                ->map(fn ($p) => ['slug' => substr($p->kunci, 8), 'judul' => $p->nilai['judul'] ?? $p->kunci])
                ->values()->all(),
        ]);
    }

    public function halaman(string $slug)
    {
        abort_unless(preg_match(self::SLUG, $slug) === 1, 404);

        $h = (array) Pengaturan::ambil('halaman.'.$slug, []);
        abort_if(! $h || ! ($h['aktif'] ?? true), 404);

        return Inertia::render('toko/halaman', [
            'judul' => $h['judul'] ?? '',
            'paragraf' => $this->paragraf($h['isi'] ?? ''),
            'judul_seo' => $h['judul_seo'] ?? '',
            'deskripsi_seo' => $h['deskripsi_seo'] ?? '',
        ]);
    }

    // ---------------------------------------------------------------- helper

    private function filter(Request $request): array
    {
        $d = $request->validate([
            'q' => ['nullable', 'string', 'max:60'],
            'kategori' => ['nullable', 'string', 'max:120', 'regex:'.self::SLUG],
            'urut' => ['nullable', Rule::in(['terbaru', 'terlaris', 'termurah', 'termahal'])],
            'page' => ['nullable', 'integer', 'min:1', 'max:500'],
        ]);

        return [
            'q' => trim((string) ($d['q'] ?? '')),
            'kategori' => $d['kategori'] ?? '',
            'urut' => $d['urut'] ?? 'terbaru',
        ];
    }

    private function cari(array $f)
    {
        $q = $this->dasar();

        if ($f['q'] !== '') {
            $q->where(fn ($w) => $w->where('produk.nama', 'like', '%'.$f['q'].'%')
                ->orWhere('produk.merek', 'like', '%'.$f['q'].'%'));
        }

        if ($f['kategori'] !== '') {
            $kat = Kategori::where('slug', $f['kategori'])->where('aktif', true)->first();
            $q->whereIn('produk.kategori_id', $kat ? $this->idKategori($kat) : [0]);
        }

        return match ($f['urut']) {
            'terlaris' => $q->orderByDesc('terjual')->orderByDesc('produk.id'),
            'termurah' => $q->orderBy('harga_min')->orderByDesc('produk.id'),
            'termahal' => $q->orderByDesc('harga_min')->orderByDesc('produk.id'),
            default => $q->orderByDesc('produk.id'),
        };
    }

    /** Kategori beserta seluruh turunannya. */
    private function idKategori(Kategori $kat): array
    {
        $ids = [$kat->id];
        $baris = [$kat->id];
        for ($i = 0; $i < 3; $i++) {
            $anak = Kategori::whereIn('induk_id', $baris)->pluck('id')->all();
            if (! $anak) {
                break;
            }
            $ids = array_merge($ids, $anak);
            $baris = $anak;
        }

        return $ids;
    }

    /** Produk aktif yang punya minimal satu varian aktif, lengkap dengan harga termurah, stok, dan jumlah terjual. */
    private function dasar()
    {
        $varian = fn () => DB::table('varian_produk')
            ->whereColumn('varian_produk.produk_id', 'produk.id')
            ->where('varian_produk.aktif', true)
            ->whereNull('varian_produk.deleted_at');

        return Produk::query()
            ->where('produk.aktif', true)
            ->whereExists(fn ($q) => $q->selectRaw('1')->from('varian_produk')
                ->whereColumn('varian_produk.produk_id', 'produk.id')
                ->where('varian_produk.aktif', true)->whereNull('varian_produk.deleted_at'))
            ->select('produk.*')
            ->selectSub($varian()->selectRaw('MIN(varian_produk.harga)'), 'harga_min')
            ->selectSub($varian()->select('varian_produk.harga_coret')
                ->orderBy('varian_produk.harga')->orderBy('varian_produk.id')->limit(1), 'harga_coret_min')
            ->selectSub($varian()->selectRaw('COALESCE(SUM(varian_produk.stok - varian_produk.stok_ditahan), 0)'), 'tersedia')
            ->selectSub(
                DB::table('item_pesanan as i')
                    ->join('pesanan as p', 'p.id', '=', 'i.pesanan_id')
                    ->whereColumn('i.produk_id', 'produk.id')
                    ->whereIn('p.status', self::BERBAYAR)
                    ->selectRaw('COALESCE(SUM(i.jumlah), 0)'),
                'terjual'
            );
    }

    private function kartu($p): array
    {
        $harga = (float) $p->harga_min;
        $coret = $p->harga_coret_min !== null ? (float) $p->harga_coret_min : 0.0;
        $coret = $coret > $harga ? $coret : null;
        $g = is_array($p->gambar) ? ($p->gambar[0] ?? null) : null;

        return [
            'id' => $p->id,
            'slug' => $p->slug,
            'nama' => $p->nama,
            'merek' => $p->merek,
            'gambar' => $g ? '/storage/'.$g : null,
            'harga' => $harga,
            'harga_coret' => $coret,
            'diskon' => $coret ? (int) round(($coret - $harga) / $coret * 100) : null,
            'terjual' => (int) $p->terjual,
            'habis' => (int) $p->tersedia <= 0,
        ];
    }

    private function paragraf(string $isi): array
    {
        return array_values(array_filter(array_map('trim', preg_split('/\R{2,}/', $isi) ?: [])));
    }

    private function rp(mixed $n): string
    {
        return 'Rp'.number_format((float) $n, 0, ',', '.');
    }
}
