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
        Schema::create('voucher', function (Blueprint $table) {
            $table->id();
            $table->string('kode', 40)->unique();
            $table->enum('jenis', ['persen', 'nominal', 'gratis_ongkir']);
            $table->decimal('nilai', 15, 2);
            $table->decimal('diskon_maksimal', 15, 2)->nullable();
            $table->decimal('belanja_minimal', 15, 2)->default(0);
            $table->unsignedInteger('kuota')->nullable();
            $table->unsignedInteger('terpakai')->default(0);
            $table->unsignedInteger('batas_per_pengguna')->default(1);
            $table->dateTime('berlaku_mulai');
            $table->dateTime('berlaku_sampai');
            $table->boolean('aktif')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('voucher');
    }
};
