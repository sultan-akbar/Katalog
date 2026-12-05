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
        Schema::create('alamat', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pengguna_id')->constrained('users')->cascadeOnDelete();
            $table->string('label', 50)->nullable();
            $table->string('nama_penerima', 100);
            $table->string('telepon', 20);
            $table->string('provinsi', 100);
            $table->string('kota', 100);
            $table->string('kecamatan', 100)->nullable();
            $table->unsignedInteger('kota_id_ro');
            $table->string('kode_pos', 10)->nullable();
            $table->text('alamat_lengkap');
            $table->boolean('utama')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('alamat');
    }
};
