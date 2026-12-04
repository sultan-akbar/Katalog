<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('varian_produk', 'kode_warna')) {
            Schema::table('varian_produk', function (Blueprint $table) {
                $table->string('kode_warna', 50)->nullable()->after('nama_warna');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('varian_produk', 'kode_warna')) {
            Schema::table('varian_produk', fn (Blueprint $table) => $table->dropColumn('kode_warna'));
        }
    }
};
