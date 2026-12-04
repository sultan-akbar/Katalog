<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class VarianProduk extends Model
{


    use SoftDeletes;
    protected $table = 'varian_produk';
    protected $guarded = ['id'];
    protected $casts = ['aktif' => 'boolean'];

    public function produk()
    {
        return $this->belongsTo(Produk::class);
    }
    public function mutasi()
    {
        return $this->hasMany(MutasiStok::class, 'varian_id');
    }

    public function getStokTersediaAttribute(): int
    {
        return $this->stok - $this->stok_ditahan;
    }

    public function scopeStokMenipis($q)
    {
        return $q->where('aktif', true)->whereRaw('(stok - stok_ditahan) <= stok_minimum');
    }

    public function getLabelAttribute(): string
    {
        return trim(collect([
            $this->nama_warna,
            $this->kode_warna ? '(' . $this->kode_warna . ')' : null,
            $this->label_ukuran,
        ])->filter()->implode(' ')) ?: (string) $this->sku;
    }
}
