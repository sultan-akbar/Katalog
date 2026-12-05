<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Refund;
use App\Services\RefundService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use RuntimeException;

class RefundController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('can:refund.lihat', only: ['index', 'show']),
            new Middleware('can:refund.proses', only: ['setujui', 'tolak', 'selesai']),
        ];
    }

    public function index(Request $request)
    {
        $request->validate([
            'status' => ['nullable', Rule::in(['diajukan', 'disetujui', 'ditolak', 'selesai'])],
            'q' => ['nullable', 'string', 'max:50'],
        ]);

        $daftar = Refund::with(['pesanan:id,nomor_pesanan', 'pengguna:id,name'])
            ->when($request->status, fn ($b, $v) => $b->where('status', $v))
            ->when($request->q, fn ($b, $v) => $b->where(fn ($w) => $w->where('nomor', 'like', "%$v%")
                ->orWhereHas('pesanan', fn ($p) => $p->where('nomor_pesanan', 'like', "%$v%"))))
            ->latest('id')->paginate(15)->withQueryString()
            ->through(fn (Refund $r) => [
                'id' => $r->id, 'nomor' => $r->nomor, 'pesanan' => $r->pesanan?->nomor_pesanan, 'pembeli' => $r->pengguna?->name,
                'alasan' => RefundService::ALASAN[$r->alasan] ?? $r->alasan, 'nominal' => (float) $r->nominal_diajukan,
                'status' => $r->status, 'tanggal' => $r->created_at?->format('d/m/Y H:i'),
            ]);

        return Inertia::render('admin/refund/index', [
            'daftar' => $daftar,
            'filter' => ['status' => $request->status ?? '', 'q' => $request->q ?? ''],
            'jumlah' => Refund::selectRaw('status, COUNT(*) as c')->groupBy('status')->pluck('c', 'status'),
        ]);
    }

    public function show(Refund $refund)
    {
        $refund->load(['pesanan', 'pengguna:id,name,email,telepon']);
        $p = $refund->pesanan;

        return Inertia::render('admin/refund/show', [
            'klaim' => $refund->tampilan(true),
            'pesanan' => [
                'id' => $p->id, 'nomor' => $p->nomor_pesanan, 'status' => $p->status, 'total' => (float) $p->total_bayar,
                'resi' => $p->nomor_resi, 'dikirim' => $p->dikirim_pada?->format('d/m/Y H:i'), 'selesai' => $p->selesai_pada?->format('d/m/Y H:i'),
            ],
            'pembeli' => $refund->pengguna?->only(['name', 'email', 'telepon']),
            'bisa_proses' => Gate::allows('refund.proses'),
        ]);
    }

    public function setujui(Request $request, Refund $refund, RefundService $svc)
    {
        $d = $request->validate([
            'solusi' => ['required', Rule::in(['refund', 'tukar'])],
            'nominal' => ['required_if:solusi,refund', 'nullable', 'numeric', 'min:1'],
            'catatan' => ['nullable', 'string', 'max:500'],
        ]);

        return $this->jalankan(fn () => $svc->setujui($refund, $request->user(), $d['solusi'],
            isset($d['nominal']) ? (float) $d['nominal'] : null, $d['catatan'] ?? null), 'Klaim disetujui.');
    }

    public function tolak(Request $request, Refund $refund, RefundService $svc)
    {
        $d = $request->validate(['catatan' => ['required', 'string', 'min:10', 'max:500']]);

        return $this->jalankan(fn () => $svc->tolak($refund, $request->user(), $d['catatan']), 'Klaim ditolak.');
    }

    public function selesai(Request $request, Refund $refund, RefundService $svc)
    {
        $d = $request->validate(['referensi' => ['nullable', 'string', 'max:100'], 'catatan' => ['nullable', 'string', 'max:500']]);

        return $this->jalankan(fn () => $svc->selesaikan($refund, $request->user(), $d['referensi'] ?? null, $d['catatan'] ?? null), 'Klaim diselesaikan.');
    }

    private function jalankan(callable $fn, string $ok)
    {
        try {
            $fn();
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', $ok);
    }
}
