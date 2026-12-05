<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class AkunController extends Controller
{
    public function profil(Request $request)
    {
        $u = $request->user();

        return Inertia::render('toko/akun-profil', [
            'profil' => [
                'name' => $u->name,
                'email' => $u->email,
                'telepon' => $u->telepon,
                'terverifikasi' => $u->email_verified_at !== null,
                'perlu_verifikasi' => $u instanceof MustVerifyEmail,
                'admin' => $u->isAdmin(),
            ],
        ]);
    }

    public function ubahProfil(Request $request)
    {
        $u = $request->user();

        $d = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email:rfc', 'max:150', Rule::unique('users', 'email')->ignore($u->id)],
            'telepon' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s()]{6,20}$/'],
        ]);

        // email admin hanya diubah oleh Super Admin (lewat menu Kelola Admin)
        if ($u->isAdmin()) {
            $d['email'] = $u->email;
        }

        $emailBerubah = $u->email !== $d['email'];
        $perluVerifikasi = $u instanceof MustVerifyEmail;

        $u->forceFill([
            'name' => $d['name'],
            'email' => $d['email'],
            'telepon' => $d['telepon'] ?? null,
        ]);
        if ($emailBerubah && $perluVerifikasi) {
            $u->forceFill(['email_verified_at' => null]);
        }
        $u->save();

        if ($emailBerubah && $perluVerifikasi) {
            $u->sendEmailVerificationNotification();

            return back()->with('success', 'Profil disimpan. Kami mengirim tautan verifikasi ke email baru Anda.');
        }

        return back()->with('success', 'Profil disimpan.');
    }

    public function keamanan(Request $request)
    {
        $u = $request->user();

        return Inertia::render('toko/akun-keamanan', [
            'dua_langkah' => $u->getAttribute('two_factor_confirmed_at') !== null,
            'login_terakhir' => $u->login_terakhir_pada?->format('d/m/Y H:i'),
        ]);
    }

    public function ubahSandi(Request $request)
    {
        $u = $request->user();

        $d = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', 'different:current_password', Password::min(8)->letters()->numbers()],
        ]);

        $u->forceFill([
            'password' => $d['password'], // di-hash oleh cast 'hashed'
            'remember_token' => Str::random(60),
        ])->save();

        // keluarkan perangkat lain, sesi ini tetap aktif
        DB::table('sessions')->where('user_id', $u->id)
            ->where('id', '!=', $request->session()->getId())->delete();

        return back()->with('success', 'Kata sandi diperbarui. Perangkat lain sudah dikeluarkan.');
    }

    public function hapus(Request $request)
    {
        $u = $request->user();
        $request->validate(['password' => ['required', 'current_password']]);

        if ($u->isAdmin()) {
            return back()->with('error', 'Akun admin tidak dapat dihapus dari sini. Hubungi Super Admin.');
        }

        DB::transaction(function () use ($u) {
            DB::table('sessions')->where('user_id', $u->id)->delete();
            $u->alamat()->delete();
            // anonimkan data pribadi; riwayat pesanan tetap utuh untuk pembukuan toko
            $u->forceFill([
                'name' => 'Akun dihapus',
                'email' => 'hapus-'.$u->id.'-'.Str::lower(Str::random(6)).'@sinergiwarna.invalid',
                'telepon' => null,
                'password' => Str::random(40),
                'remember_token' => null,
                'aktif' => false,
            ])->save();
            $u->delete(); // soft delete
        });

        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
