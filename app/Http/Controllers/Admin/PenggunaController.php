<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Peran;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class PenggunaController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return ['can:pengguna.kelola'];
    }

    public function index(Request $request)
    {
        $request->validate(['q' => ['nullable', 'string', 'max:100']]);

        $peranAdmin = $this->peranAdmin();

        $admin = User::query()
            ->where('peran', '!=', Peran::Pelanggan->value)
            ->when($request->q, fn ($b, $v) => $b->where(
                fn ($w) => $w->where('name', 'like', "%$v%")->orWhere('email', 'like', "%$v%")
            ))
            ->orderBy('name')->paginate(15)->withQueryString()
            ->through(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'telepon' => $u->telepon,
                'peran' => $u->peran->value,
                'peran_label' => $u->peran->label(),
                'aktif' => (bool) $u->aktif,
                'login_terakhir' => $u->login_terakhir_pada?->format('d/m/Y H:i'),
                'saya' => $u->id === $request->user()->id,
            ]);

        return Inertia::render('admin/pengguna/index', [
            'admin' => $admin,
            'q' => $request->q ?? '',
            'peranOpsi' => collect($peranAdmin)->map(fn (Peran $p) => ['nilai' => $p->value, 'label' => $p->label()])->values(),
            'matriks' => collect($peranAdmin)->map(function (Peran $p) {
                $izin = $p->izin();
                $semua = in_array('*', $izin, true);

                return [
                    'label' => $p->label(),
                    'semua' => $semua,
                    'grup' => $semua ? [] : collect($izin)
                        ->groupBy(fn ($k) => Str::before($k, '.'))
                        ->map(fn ($g) => $g->map(fn ($k) => Str::after($k, '.'))->values()->all())->all(),
                ];
            })->values(),
        ]);
    }

    public function store(Request $request)
    {
        $d = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')],
            'telepon' => ['nullable', 'string', 'max:20'],
            'password' => ['required', Password::min(8)->letters()->numbers()],
            'peran' => ['required', Rule::in($this->nilaiPeranAdmin())],
        ]);

        $u = new User;
        $u->forceFill([
            'name' => $d['name'],
            'email' => $d['email'],
            'telepon' => $d['telepon'] ?? null,
            'password' => $d['password'], // di-hash oleh cast 'hashed'
            'peran' => Peran::from($d['peran']),
            'aktif' => $request->boolean('aktif', true),
            'email_verified_at' => now(),
        ])->save();

        return back()->with('success', 'Akun admin ditambahkan.');
    }

    public function update(Request $request, User $pengguna)
    {
        abort_if($pengguna->peran === Peran::Pelanggan, 404);

        $d = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($pengguna->id)],
            'telepon' => ['nullable', 'string', 'max:20'],
            'password' => ['nullable', Password::min(8)->letters()->numbers()],
            'peran' => ['required', Rule::in($this->nilaiPeranAdmin())],
        ]);

        $peranBaru = Peran::from($d['peran']);
        $aktif = $request->boolean('aktif');
        $sendiri = $pengguna->id === $request->user()->id;
        $berubahAkses = $peranBaru !== $pengguna->peran || ! $aktif;

        if ($sendiri && $berubahAkses) {
            return back()->with('error', 'Anda tidak dapat mengubah peran atau menonaktifkan akun Anda sendiri.');
        }
        if ($pengguna->peran === Peran::SuperAdmin && $berubahAkses && ! $this->adaSuperAdminLain($pengguna)) {
            return back()->with('error', 'Harus ada minimal satu Super Admin aktif.');
        }

        $data = [
            'name' => $d['name'],
            'email' => $d['email'],
            'telepon' => $d['telepon'] ?? null,
            'peran' => $peranBaru,
            'aktif' => $aktif,
        ];
        $passwordBerubah = filled($d['password'] ?? null);
        if ($passwordBerubah) {
            $data['password'] = $d['password'];
        }
        $pengguna->forceFill($data)->save();

        // paksa login ulang bila akses berubah (kecuali akun sendiri)
        if (! $sendiri && ($passwordBerubah || $berubahAkses)) {
            DB::table('sessions')->where('user_id', $pengguna->id)->delete();
        }

        return back()->with('success', 'Akun admin diperbarui.');
    }

    public function destroy(Request $request, User $pengguna)
    {
        abort_if($pengguna->peran === Peran::Pelanggan, 404);

        if ($pengguna->id === $request->user()->id) {
            return back()->with('error', 'Anda tidak dapat menghapus akun Anda sendiri.');
        }
        if ($pengguna->peran === Peran::SuperAdmin && ! $this->adaSuperAdminLain($pengguna)) {
            return back()->with('error', 'Harus ada minimal satu Super Admin aktif.');
        }

        DB::table('sessions')->where('user_id', $pengguna->id)->delete();
        $pengguna->delete(); // soft delete

        return back()->with('success', 'Akun admin dihapus.');
    }

    /** @return Peran[] */
    private function peranAdmin(): array
    {
        return array_values(array_filter(Peran::cases(), fn (Peran $p) => $p !== Peran::Pelanggan));
    }

    private function nilaiPeranAdmin(): array
    {
        return array_map(fn (Peran $p) => $p->value, $this->peranAdmin());
    }

    private function adaSuperAdminLain(User $kecuali): bool
    {
        return User::where('peran', Peran::SuperAdmin->value)
            ->where('aktif', true)->where('id', '!=', $kecuali->id)->exists();
    }
}
