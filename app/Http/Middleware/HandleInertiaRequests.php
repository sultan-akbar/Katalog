<?php

namespace App\Http\Middleware;

use App\Models\Pengaturan;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
                'izin' => $request->user()?->peran?->izin() ?? [],
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'toko' => fn () => $request->is('admin*') ? null : array_merge(
                ['nama' => config('app.name'), 'logo' => null, 'telepon' => '', 'whatsapp' => '', 'email' => '', 'alamat' => ''],
                (array) Pengaturan::ambil('toko', []),
            ),
            'footer' => fn () => $request->is('admin*') ? null : $this->footerToko(),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    private function footerToko(): array
    {
        $f = (array) Pengaturan::ambil('footer', []);

        return [
            'tentang' => $f['tentang'] ?? '',
            'hak_cipta' => ($f['hak_cipta'] ?? '') ?: '© '.date('Y').' '.config('app.name'),
            'kolom' => array_values((array) ($f['kolom'] ?? [])),
            'sosial' => array_values(array_filter((array) ($f['sosial'] ?? []), fn ($s) => $s['aktif'] ?? true)),
        ];
    }
}
