<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Produk extends Model
{
    use SoftDeletes;

    protected $table = 'produk';

    protected $guarded = ['id'];

    protected $casts = ['spesifikasi' => 'array', 'gambar' => 'array', 'unggulan' => 'boolean', 'aktif' => 'boolean'];

    public function kategori()
    {
        return $this->belongsTo(Kategori::class);
    }

    public function varian()
    {
        return $this->hasMany(VarianProduk::class);
    }
}
