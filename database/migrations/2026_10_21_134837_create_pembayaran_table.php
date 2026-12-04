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
        Schema::create('pembayaran', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pesanan_id')->constrained('pesanan');
            $table->string('merchant_ref', 50)->unique();
            $table->string('referensi_tripay', 60)->nullable()->unique();
            $table->string('kode_metode', 30);
            $table->string('nama_metode', 80)->nullable();
            $table->decimal('jumlah', 15, 2);
            $table->decimal('biaya_merchant', 15, 2)->default(0);
            $table->decimal('biaya_pelanggan', 15, 2)->default(0);
            $table->decimal('jumlah_diterima', 15, 2)->nullable();
            $table->string('kode_bayar', 100)->nullable();
            $table->string('url_checkout', 500)->nullable();
            $table->string('url_qr', 500)->nullable();
            $table->enum('status', ['belum_dibayar', 'dibayar', 'kedaluwarsa', 'gagal', 'dikembalikan'])
                ->default('belum_dibayar');
            $table->dateTime('batas_bayar_pada')->nullable();
            $table->dateTime('dibayar_pada')->nullable();
            $table->json('respon_tripay')->nullable();
            $table->json('payload_callback')->nullable();
            $table->dateTime('callback_pada')->nullable();
            $table->timestamps();

            $table->index(['status', 'dibayar_pada']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pembayaran');
    }
};
