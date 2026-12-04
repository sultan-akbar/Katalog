<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    /**
     * Run the migrations.
     */


    public function up(): void
    {
        Schema::create('produk', function (Blueprint $table) {
            $table->id();
            $table->foreignId('kategori_id')->constrained('kategori');
            $table->string('nama', 200);
            $table->string('slug', 220)->unique();
            $table->string('merek', 100)->nullable();
            $table->mediumText('deskripsi')->nullable();
            $table->json('spesifikasi')->nullable();
            $table->json('gambar')->nullable();
            $table->boolean('unggulan')->default(false);
            $table->boolean('aktif')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['kategori_id', 'aktif']);
            $table->index(['unggulan', 'aktif']);
            if (DB::getDriverName() !== 'sqlite') {
                $table->fullText(['nama', 'merek']);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('produk');
    }
};
