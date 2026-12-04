<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MutasiStok extends Model
{
    protected $table = 'mutasi_stok';

    protected $guarded = ['id'];

    const CREATED_AT = 'dibuat_pada';

    const UPDATED_AT = null; // ledger: hanya INSERT

    public function varian()
    {
        return $this->belongsTo(VarianProduk::class, 'varian_id');
    }
}
