<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Alamat extends Model
{
    protected $table = 'alamat';

    protected $guarded = ['id', 'pengguna_id'];

    protected $casts = ['utama' => 'boolean'];

    public function pengguna()
    {
        return $this->belongsTo(User::class, 'pengguna_id');
    }
}
