<?php

namespace App\Http\Controllers;

use App\Models\Produk; // sesuaikan nama model & kolom
use Illuminate\Support\Facades\Cache;

class SitemapController extends Controller
{
    public function __invoke()
    {
        $xml = Cache::remember('sitemap.xml', now()->addHours(6), function () {
            $halaman = [
                ['/',        'daily',  '1.0'],
                ['/shop',    'daily',  '0.9'],
                // tambahkan halaman publik lain: '/tentang', '/layanan', '/kontak'
            ];

            $produk = Produk::query()
                ->where('aktif', true)          // sesuaikan
                ->whereNotNull('slug')
                ->get(['slug', 'updated_at']);

            return view('sitemap', compact('halaman', 'produk'))->render();
        });

        return response($xml, 200)->header('Content-Type', 'application/xml');
    }
}
