<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RiwayatPesanan extends Model
{
    protected $table = 'riwayat_pesanan';

    protected $guarded = ['id'];

    public $timestamps = false;

    protected $casts = ['waktu_kejadian' => 'datetime'];

    public function pesanan()
    {
        return $this->belongsTo(Pesanan::class);
    }
}
