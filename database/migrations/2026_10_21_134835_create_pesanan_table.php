<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('pesanan', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_pesanan', 30)->unique();
            $table->foreignId('pengguna_id')->constrained('users');
            $table->enum('status', ['menunggu_pembayaran', 'dibayar', 'diproses', 'dikirim', 'selesai',
                'dibatalkan', 'kedaluwarsa', 'dikembalikan'])->default('menunggu_pembayaran');

            $table->decimal('subtotal', 15, 2);
            $table->decimal('ongkos_kirim', 15, 2)->default(0);
            $table->decimal('potongan_diskon', 15, 2)->default(0);
            $table->decimal('biaya_pembayaran', 15, 2)->default(0);
            $table->decimal('total_bayar', 15, 2);
            $table->decimal('total_hpp', 15, 2)->default(0);
            $table->foreignId('voucher_id')->nullable()->constrained('voucher')->nullOnDelete();

            $table->string('nama_penerima', 100);
            $table->string('telepon_penerima', 20);
            $table->text('alamat_tujuan');
            $table->unsignedInteger('kota_tujuan_id_ro')->nullable();

            $table->enum('metode_kirim', ['ekspedisi', 'kurir_toko', 'ambil_di_toko'])->default('ekspedisi');
            $table->string('ekspedisi_kode', 20)->nullable();
            $table->string('layanan', 50)->nullable();
            $table->string('nomor_resi', 60)->nullable();
            $table->string('kurir_nama', 100)->nullable();
            $table->string('kurir_telepon', 20)->nullable();
            $table->unsignedInteger('total_berat_gram')->default(0);
            $table->enum('status_kirim', ['menunggu', 'disiapkan', 'dikirim', 'dalam_pengantaran',
                'terkirim', 'gagal', 'dikembalikan'])->default('menunggu');
            $table->string('lokasi_terakhir', 150)->nullable();
            $table->string('foto_bukti_url')->nullable();
            $table->string('catatan_pembeli', 500)->nullable();
            $table->string('catatan_admin', 500)->nullable();

            $table->dateTime('batas_bayar_pada')->nullable();
            $table->dateTime('dibayar_pada')->nullable();
            $table->dateTime('dikirim_pada')->nullable();
            $table->dateTime('selesai_pada')->nullable();
            $table->timestamps();

            $table->index(['pengguna_id', 'created_at']);
            $table->index(['status', 'created_at']);
            $table->index('dibayar_pada');
            $table->index(['status', 'batas_bayar_pada']);
            $table->index('nomor_resi');
            $table->index(['voucher_id', 'pengguna_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pesanan');
    }
};
