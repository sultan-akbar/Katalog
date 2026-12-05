<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Kategori extends Model
{
    protected $table = 'kategori';

    protected $guarded = ['id'];

    protected $casts = ['aktif' => 'boolean'];

    public function induk()
    {
        return $this->belongsTo(self::class, 'induk_id');
    }

    public function anak()
    {
        return $this->hasMany(self::class, 'induk_id');
    }

    public function produk()
    {
        return $this->hasMany(Produk::class);
    }
}
