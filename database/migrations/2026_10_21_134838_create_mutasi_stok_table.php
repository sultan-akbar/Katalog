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
        Schema::create('mutasi_stok', function (Blueprint $table) {
            $table->id();
            $table->foreignId('varian_id')->constrained('varian_produk');
            $table->enum('jenis', ['barang_masuk', 'penjualan', 'tahan', 'lepas_tahan',
                'penyesuaian', 'retur', 'rusak', 'opname']);
            $table->integer('perubahan_jumlah');
            $table->integer('stok_setelah');
            $table->decimal('harga_modal_satuan', 15, 2)->nullable();
            $table->unsignedBigInteger('pesanan_id')->nullable();
            $table->string('catatan')->nullable();
            $table->unsignedBigInteger('dibuat_oleh')->nullable();
            $table->timestamp('dibuat_pada')->useCurrent();

            $table->index(['varian_id', 'dibuat_pada']);
            $table->index(['jenis', 'dibuat_pada']);
            $table->index('pesanan_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('mutasi_stok');
    }
};
