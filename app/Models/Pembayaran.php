<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pembayaran extends Model
{
    protected $table = 'pembayaran';

    protected $guarded = ['id'];

    protected $casts = [
        'respon_tripay' => 'array',
        'payload_callback' => 'array',
        'batas_bayar_pada' => 'datetime',
        'dibayar_pada' => 'datetime',
        'callback_pada' => 'datetime',
    ];

    public function pesanan()
    {
        return $this->belongsTo(Pesanan::class);
    }
}
