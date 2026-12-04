<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ItemPesanan extends Model
{
    protected $table = 'item_pesanan';

    protected $guarded = ['id'];

    public $timestamps = false;

    public function pesanan()
    {
        return $this->belongsTo(Pesanan::class);
    }

    public function varian()
    {
        return $this->belongsTo(VarianProduk::class, 'varian_id');
    }
}
