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
        // tambahkan di atas: use Illuminate\Support\Facades\DB;
        Schema::create('varian_produk', function (Blueprint $table) {
            $table->id();
            $table->foreignId('produk_id')->constrained('produk')->cascadeOnDelete();
            $table->string('sku', 60)->unique();
            $table->string('nama_warna', 80)->nullable();
            $table->char('warna_hex', 7)->nullable();
            $table->string('label_ukuran', 30)->nullable();
            $table->decimal('harga', 15, 2);
            $table->decimal('harga_coret', 15, 2)->nullable();
            $table->decimal('harga_modal', 15, 2)->nullable();
            $table->unsignedInteger('berat_gram');
            $table->integer('stok')->default(0);
            $table->integer('stok_ditahan')->default(0);
            $table->integer('stok_minimum')->default(5);
            $table->boolean('aktif')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['produk_id', 'aktif']);
            $table->index(['aktif', 'stok']);
        });

        DB::statement('ALTER TABLE varian_produk ADD CONSTRAINT chk_varian_stok CHECK (stok >= 0 AND stok_ditahan >= 0)');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('varian_produk');
    }
};
