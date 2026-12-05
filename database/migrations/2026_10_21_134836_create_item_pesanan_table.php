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
        Schema::create('item_pesanan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pesanan_id')->constrained('pesanan')->cascadeOnDelete();
            $table->foreignId('varian_id')->constrained('varian_produk');
            $table->unsignedBigInteger('produk_id');
            $table->unsignedBigInteger('kategori_id');
            $table->string('nama_produk', 200);
            $table->string('nama_varian', 150)->nullable();
            $table->string('sku', 60);
            $table->decimal('harga', 15, 2);
            $table->decimal('harga_modal', 15, 2)->nullable();
            $table->unsignedInteger('jumlah');
            $table->decimal('subtotal', 15, 2);

            $table->index('produk_id');
            $table->index('kategori_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('item_pesanan');
    }
};
