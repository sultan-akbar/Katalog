<?php

namespace App\Http\Controllers;

use App\Models\Pesanan;
use App\Models\Refund;
use App\Services\RefundService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use RuntimeException;

class RefundSayaController extends Controller
{
    public function tampil(Request $request, string $nomor, RefundService $svc)
    {
        $p = $this->pesanan($request, $nomor)->load('item');
        $r = $p->refund;

        return Inertia::render('toko/refund', [
            'pesanan' => ['nomor' => $p->nomor_pesanan, 'status' => $p->status, 'total' => (float) $p->total_bayar],
            'item' => $p->item->map(fn ($i) => [
                'id' => $i->id, 'nama' => $i->nama_produk, 'varian' => $i->nama_varian,
                'harga' => (float) $i->harga, 'jumlah' => $i->jumlah,
            ])->values(),
            'halangan' => $r ? null : $svc->halangan($p),
            'alasan' => RefundService::ALASAN,
            'batas_jam' => RefundService::BATAS_JAM,
            'klaim' => $r?->tampilan(),
        ]);
    }

    public function simpan(Request $request, string $nomor, RefundService $svc)
    {
        $p = $this->pesanan($request, $nomor);

        $d = $request->validate([
            'alasan' => ['required', Rule::in(array_keys(RefundService::ALASAN))],
            'deskripsi' => ['required', 'string', 'min:20', 'max:1000'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.item_id' => ['required', 'integer', 'distinct'],
            'items.*.jumlah' => ['required', 'integer', 'min:1', 'max:99'],
            'solusi' => ['required', Rule::in(['refund', 'tukar'])],
            'bank' => ['required_if:solusi,refund', 'nullable', 'string', 'max:60'],
            'rekening_nomor' => ['required_if:solusi,refund', 'nullable', 'string', 'max:40', 'regex:/^[0-9\-\s]{5,40}$/'],
            'rekening_nama' => ['required_if:solusi,refund', 'nullable', 'string', 'max:100'],
            'video' => ['required', 'file', 'mimetypes:video/mp4,video/quicktime,video/webm,video/x-matroska', 'max:51200'],
            'foto' => ['required', 'array', 'min:2', 'max:6'],
            'foto.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'setuju' => ['accepted'],
        ]);

        try {
            $r = $svc->ajukan($request->user(), $p, $d, $request->file('video'), $request->file('foto', []));
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return redirect()->route('refund.tampil', $nomor)->with('success', "Klaim {$r->nomor} terkirim. Kami akan memverifikasi dalam maksimal 3 hari kerja.");
    }

    /** Berkas bukti (privat): hanya pemilik klaim dan admin yang berhak. */
    public function berkas(Request $request, Refund $refund, string $jenis, ?int $i = null)
    {
        abort_unless($refund->pengguna_id === $request->user()->id || Gate::allows('refund.lihat'), 403);

        $path = $jenis === 'video' ? $refund->video : ($i !== null ? ($refund->foto[$i] ?? null) : null);
        abort_if(! $path || ! Storage::disk('local')->exists($path), 404);

        return response()->file(Storage::disk('local')->path($path), [
            'Cache-Control' => 'private, max-age=3600', 'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    private function pesanan(Request $request, string $nomor): Pesanan
    {
        abort_unless(preg_match('/^[A-Za-z0-9\-]{5,40}$/', $nomor) === 1, 404);

        return Pesanan::where('nomor_pesanan', $nomor)->where('pengguna_id', $request->user()->id)->firstOrFail();
    }
}
