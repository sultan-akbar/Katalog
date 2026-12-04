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
        Schema::create('riwayat_pesanan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pesanan_id')->constrained('pesanan')->cascadeOnDelete();
            $table->enum('jenis', ['status', 'pengiriman']);
            $table->string('status', 40);
            $table->string('judul', 150);
            $table->string('keterangan', 500)->nullable();
            $table->string('lokasi', 150)->nullable();
            $table->enum('sumber', ['sistem', 'admin', 'kurir_toko', 'ekspedisi'])->default('sistem');
            $table->unsignedBigInteger('dibuat_oleh')->nullable();
            $table->dateTime('waktu_kejadian');
            $table->char('sidik_jari', 40)->nullable();

            $table->index(['pesanan_id', 'waktu_kejadian']);
            $table->unique(['pesanan_id', 'sidik_jari']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('riwayat_pesanan');
    }
};
