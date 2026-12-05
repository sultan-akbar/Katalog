<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Voucher extends Model
{
    protected $table = 'voucher';

    protected $guarded = ['id'];

    protected $casts = ['berlaku_mulai' => 'datetime', 'berlaku_sampai' => 'datetime', 'aktif' => 'boolean'];

    public function pesanan()
    {
        return $this->hasMany(Pesanan::class);
    }
}
