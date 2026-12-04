<?php

namespace App\Support;

use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Slug
{
    public static function unik(string $model, string $nama, ?int $ignoreId = null): string
    {
        $dasar = Str::slug($nama) ?: 'item';
        $slug = $dasar;
        $i = 2;

        while (true) {
            $q = $model::query();
            if (in_array(SoftDeletes::class, class_uses_recursive($model))) {
                $q->withTrashed(); // unique index di DB ikut menghitung data terhapus
            }
            if (! $q->where('slug', $slug)->when($ignoreId, fn ($x) => $x->where('id', '!=', $ignoreId))->exists()) {
                return $slug;
            }
            $slug = $dasar.'-'.$i++;
        }
    }
}
