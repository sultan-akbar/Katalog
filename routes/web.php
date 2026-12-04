<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\KategoriController;
use App\Http\Controllers\Admin\ProdukController;
use App\Http\Controllers\Admin\LaporanStokController;
use App\Http\Controllers\Admin\StokController;
use App\Http\Controllers\Admin\PesananController;
use App\Http\Controllers\Admin\LaporanPenjualanController;
use App\Http\Controllers\Admin\PembayaranController;
use App\Http\Controllers\Admin\PenggunaController;
use App\Http\Controllers\Admin\PengaturanController;
use App\Http\Controllers\Admin\TampilanController;
use App\Http\Controllers\Admin\VoucherController;
use App\Http\Controllers\TokoController;
use App\Http\Controllers\AkunController;
use App\Http\Controllers\AlamatController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\LokasiController;
use App\Http\Controllers\PesananSayaController;
use App\Http\Controllers\TripayCallbackController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\Admin\RefundController as AdminRefundController;
use App\Http\Controllers\RefundSayaController;



// ---------- Toko (publik) ----------
Route::get('/', [TokoController::class, 'beranda'])->name('home');
Route::get('shop', [TokoController::class, 'shop'])->name('shop');
Route::get('shop/muat', [TokoController::class, 'muat'])->middleware('throttle:60,1')->name('shop.muat');
Route::get('produk/{slug}', [TokoController::class, 'detail'])->name('produk.detail');
Route::get('keranjang', fn() => Inertia::render('toko/keranjang'))->name('keranjang');
Route::get('keranjang/detail', [TokoController::class, 'keranjangDetail'])->middleware('throttle:60,1')->name('keranjang.detail');
Route::get('akun', [TokoController::class, 'akun'])->name('akun');
Route::get('halaman/{slug}', [TokoController::class, 'halaman'])->name('halaman');
Route::get('/sitemap.xml', SitemapController::class);

Route::middleware('auth')->prefix('akun')->name('akun.')->group(function () {
    Route::get('profil', [AkunController::class, 'profil'])->name('profil');
    Route::patch('profil', [AkunController::class, 'ubahProfil'])->name('profil.ubah');
    Route::delete('profil', [AkunController::class, 'hapus'])->name('hapus');
    Route::get('keamanan', [AkunController::class, 'keamanan'])->name('keamanan');
    Route::put('kata-sandi', [AkunController::class, 'ubahSandi'])->middleware('throttle:6,1')->name('sandi');
    Route::get('tampilan', fn() => Inertia::render('toko/akun-tampilan'))->name('tampilan');

    Route::get('alamat', [AlamatController::class, 'index'])->name('alamat');
    Route::post('alamat', [AlamatController::class, 'store'])->name('alamat.simpan');
    Route::put('alamat/{alamat}', [AlamatController::class, 'update'])->name('alamat.ubah');
    Route::patch('alamat/{alamat}/utama', [AlamatController::class, 'utama'])->name('alamat.utama');
    Route::delete('alamat/{alamat}', [AlamatController::class, 'destroy'])->name('alamat.hapus');
});

// ---------- Setelah login ----------
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', fn() => auth()->user()->isAdmin()
        ? redirect()->route('admin.dashboard')
        : redirect()->route('akun'))->name('dashboard');
});



Route::middleware(['auth', 'verified', 'admin'])->prefix('admin')->name('admin.')
    ->group(function () {
        Route::get('/', DashboardController::class)
            ->middleware('can:dashboard.lihat')->name('dashboard');
        Route::resource('kategori', KategoriController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::resource('produk', ProdukController::class)->except(['show']);
        Route::get('stok', [StokController::class, 'index'])->name('stok.index');
        Route::get('stok/riwayat', [StokController::class, 'riwayat'])->name('stok.riwayat');
        Route::post('stok/{varian}', [StokController::class, 'store'])->name('stok.store');

        Route::get('laporan/stok', [LaporanStokController::class, 'index'])->name('laporan.stok');
        Route::get('laporan/stok/export', [LaporanStokController::class, 'export'])->name('laporan.stok.export');

        Route::get('pesanan', [PesananController::class, 'index'])->name('pesanan.index');
        Route::get('pesanan/{pesanan}', [PesananController::class, 'show'])->name('pesanan.show');
        Route::post('pesanan/{pesanan}/status', [PesananController::class, 'status'])->name('pesanan.status');
        Route::post('pesanan/{pesanan}/lacak', [PesananController::class, 'lacak'])->name('pesanan.lacak');
        Route::patch('pesanan/{pesanan}/catatan', [PesananController::class, 'catatan'])->name('pesanan.catatan');
        Route::get('pengiriman', [PesananController::class, 'pengiriman'])->name('pengiriman.index');
        Route::get('laporan/penjualan', [LaporanPenjualanController::class, 'index'])->name('laporan.penjualan');
        Route::get('laporan/penjualan/export', [LaporanPenjualanController::class, 'export'])->name('laporan.penjualan.export');

        Route::get('pembayaran', [PembayaranController::class, 'index'])->name('pembayaran.index');
        Route::get('pembayaran/export', [PembayaranController::class, 'export'])->name('pembayaran.export');

        // Voucher
        Route::get('voucher', [VoucherController::class, 'index'])->name('voucher.index');
        Route::post('voucher', [VoucherController::class, 'store'])->name('voucher.store');
        Route::put('voucher/{voucher}', [VoucherController::class, 'update'])->name('voucher.update');
        Route::delete('voucher/{voucher}', [VoucherController::class, 'destroy'])->name('voucher.destroy');

        // Tampilan toko
        Route::get('tampilan', [TampilanController::class, 'index'])->name('tampilan.index');
        Route::post('tampilan/slide', [TampilanController::class, 'simpanSlide'])->name('tampilan.slide');
        Route::put('tampilan/footer', [TampilanController::class, 'simpanFooter'])->name('tampilan.footer');
        Route::post('tampilan/halaman', [TampilanController::class, 'simpanHalaman'])->name('tampilan.halaman.simpan');
        Route::delete('tampilan/halaman/{slug}', [TampilanController::class, 'hapusHalaman'])->name('tampilan.halaman.hapus');

        // Pengaturan
        Route::get('pengaturan', [PengaturanController::class, 'index'])->name('pengaturan.index');
        Route::post('pengaturan/toko', [PengaturanController::class, 'toko'])->name('pengaturan.toko');
        Route::put('pengaturan/pengiriman', [PengaturanController::class, 'pengiriman'])->name('pengaturan.pengiriman');
        Route::put('pengaturan/pembayaran', [PengaturanController::class, 'pembayaran'])->name('pengaturan.pembayaran');

        // Kelola admin
        Route::get('pengguna', [PenggunaController::class, 'index'])->name('pengguna.index');
        Route::post('pengguna', [PenggunaController::class, 'store'])->name('pengguna.store');
        Route::put('pengguna/{pengguna}', [PenggunaController::class, 'update'])->name('pengguna.update');
        Route::delete('pengguna/{pengguna}', [PenggunaController::class, 'destroy'])->name('pengguna.destroy');

        Route::get('refund', [AdminRefundController::class, 'index'])->name('refund.index');
        Route::get('refund/{refund}', [AdminRefundController::class, 'show'])->name('refund.show');
        Route::post('refund/{refund}/setujui', [AdminRefundController::class, 'setujui'])->name('refund.setujui');
        Route::post('refund/{refund}/tolak', [AdminRefundController::class, 'tolak'])->name('refund.tolak');
        Route::post('refund/{refund}/selesai', [AdminRefundController::class, 'selesai'])->name('refund.selesai');
    });

Route::get('lokasi/cari', [LokasiController::class, 'cari'])
    ->middleware(['auth', 'throttle:30,1'])->name('lokasi.cari');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('checkout', [CheckoutController::class, 'tampil'])->name('checkout');
    Route::get('checkout/ongkir', [CheckoutController::class, 'ongkir'])->middleware('throttle:30,1')->name('checkout.ongkir');
    Route::get('checkout/voucher', [CheckoutController::class, 'voucher'])->middleware('throttle:30,1')->name('checkout.voucher');
    Route::post('checkout', [CheckoutController::class, 'simpan'])->middleware('throttle:10,1')->name('checkout.simpan');

    Route::get('pesanan-saya', [PesananSayaController::class, 'index'])->name('pesanan.saya');
    Route::get('pesanan-saya/{nomor}', [PesananSayaController::class, 'show'])->name('pesanan.detail');
    Route::get('pesanan-saya/{nomor}/status', [PesananSayaController::class, 'status'])->middleware('throttle:30,1')->name('pesanan.cek');
    Route::post('pesanan-saya/{nomor}/cek-pembayaran', [PesananSayaController::class, 'cekPembayaran'])->middleware('throttle:6,1')->name('pesanan.cekbayar');
    Route::post('pesanan-saya/{nomor}/batalkan', [PesananSayaController::class, 'batalkan'])->middleware('throttle:6,1')->name('pesanan.batalkan');
    Route::post('pesanan-saya/{nomor}/selesai', [PesananSayaController::class, 'selesai'])->middleware('throttle:6,1')->name('pesanan.selesai');
    Route::post('pesanan-saya/{nomor}/lacak', [PesananSayaController::class, 'lacak'])->middleware('throttle:6,1')->name('pesanan.lacak');

    Route::get('pesanan-saya/{nomor}/refund', [RefundSayaController::class, 'tampil'])->name('refund.tampil');
    Route::post('pesanan-saya/{nomor}/refund', [RefundSayaController::class, 'simpan'])->middleware('throttle:5,1')->name('refund.simpan');
    Route::get('refund/{refund}/berkas/{jenis}/{i?}', [RefundSayaController::class, 'berkas'])
        ->where('jenis', 'video|foto')->whereNumber('i')->name('refund.berkas');
});

Route::post('webhook/tripay', TripayCallbackController::class)
    ->middleware('throttle:120,1')->name('webhook.tripay');

require __DIR__ . '/settings.php';
// halaman pengaturan bawaan starter kit diarahkan ke halaman akun toko
Route::redirect('settings', '/akun/profil');
Route::redirect('settings/profile', '/akun/profil');
Route::redirect('settings/appearance', '/akun/tampilan');
