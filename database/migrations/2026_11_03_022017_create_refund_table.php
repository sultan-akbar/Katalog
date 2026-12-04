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
        Schema::create('refund', function (Blueprint $table) {
            $table->id();
            $table->string('nomor', 30)->unique();
            $table->foreignId('pesanan_id')->constrained('pesanan');
            $table->foreignId('pengguna_id')->constrained('users');
            $table->enum('status', ['diajukan', 'disetujui', 'ditolak', 'selesai'])->default('diajukan');
            $table->enum('alasan', ['rusak', 'salah_kirim', 'kurang', 'bocor', 'lainnya']);
            $table->text('deskripsi');
            $table->json('item');
            $table->decimal('nominal_diajukan', 15, 2);
            $table->enum('solusi_diminta', ['refund', 'tukar']);
            $table->text('rekening_bank')->nullable();   // terenkripsi (cast encrypted)
            $table->text('rekening_nomor')->nullable();
            $table->text('rekening_nama')->nullable();
            $table->string('video');
            $table->json('foto');
            $table->enum('solusi_final', ['refund', 'tukar'])->nullable();
            $table->decimal('nominal_disetujui', 15, 2)->nullable();
            $table->text('catatan_admin')->nullable();
            $table->string('referensi_pengembalian', 100)->nullable();
            $table->foreignId('diputus_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('diputus_pada')->nullable();
            $table->dateTime('selesai_pada')->nullable();
            $table->timestamps();

            $table->unique('pesanan_id'); // satu klaim per pesanan (anti-penyalahgunaan)
            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('refund');
    }
};
