<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Pengaturan extends Model
{
    protected $table = 'pengaturan';

    protected $primaryKey = 'kunci';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $guarded = [];

    protected $casts = ['nilai' => 'array'];

    public static function ambil(string $kunci, mixed $default = null): mixed
    {
        return Cache::rememberForever("pengaturan.$kunci", fn () => static::find($kunci)?->nilai ?? $default);
    }

    public static function simpan(string $kunci, mixed $nilai, string $kelompok = 'umum'): void
    {
        static::updateOrCreate(['kunci' => $kunci], ['nilai' => $nilai, 'kelompok' => $kelompok, 'diubah_oleh' => auth()->id()]);
        Cache::forget("pengaturan.$kunci");
    }
}
