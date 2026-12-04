<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pesanan extends Model
{
    protected $table = 'pesanan';

    protected $guarded = ['id'];

    protected $casts = [
        'batas_bayar_pada' => 'datetime',
        'dibayar_pada' => 'datetime',
        'dikirim_pada' => 'datetime',
        'selesai_pada' => 'datetime',
    ];

    public function refund()
    {
        return $this->hasOne(Refund::class);
    }

    public function pengguna()
    {
        return $this->belongsTo(User::class, 'pengguna_id');
    }

    public function voucher()
    {
        return $this->belongsTo(Voucher::class);
    }

    public function item()
    {
        return $this->hasMany(ItemPesanan::class);
    }

    public function pembayaran()
    {
        return $this->hasMany(Pembayaran::class);
    }

    public function riwayat()
    {
        return $this->hasMany(RiwayatPesanan::class)->orderBy('waktu_kejadian');
    }
}
