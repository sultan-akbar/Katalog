<?php

namespace Database\Seeders;

use App\Enums\Peran;
use App\Models\User;
use Illuminate\Database\Seeder;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::firstOrNew(['email' => 'sinergiwarna@gmail.com']);
        $user->forceFill([
            'name' => 'Super Admin',
            'password' => 'admin123', // di-hash otomatis oleh cast 'hashed'
            'peran' => Peran::SuperAdmin,
            'aktif' => true,
            'email_verified_at' => now(),
        ])->save();
    }
}
