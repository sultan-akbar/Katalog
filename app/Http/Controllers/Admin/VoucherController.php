<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Voucher;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class VoucherController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return ['can:voucher.kelola'];
    }

    public function index(Request $request)
    {
        $request->validate([
            'q' => ['nullable', 'string', 'max:50'],
            'status' => ['nullable', Rule::in(['aktif', 'nonaktif', 'kedaluwarsa'])],
        ]);
        $now = now();

        $voucher = Voucher::query()
            ->when($request->q, fn ($b, $v) => $b->where('kode', 'like', "%$v%"))
            ->when($request->status === 'aktif', fn ($b) => $b->where('aktif', true)->where('berlaku_sampai', '>=', $now))
            ->when($request->status === 'nonaktif', fn ($b) => $b->where('aktif', false))
            ->when($request->status === 'kedaluwarsa', fn ($b) => $b->where('berlaku_sampai', '<', $now))
            ->latest('id')->paginate(12)->withQueryString()
            ->through(function ($v) use ($now) {
                $status = ! $v->aktif ? 'nonaktif'
                    : ($now->lt($v->berlaku_mulai) ? 'belum'
                    : ($now->gt($v->berlaku_sampai) ? 'kedaluwarsa'
                    : (($v->kuota !== null && $v->terpakai >= $v->kuota) ? 'habis' : 'berlaku')));

                return [
                    'id' => $v->id,
                    'kode' => $v->kode,
                    'jenis' => $v->jenis,
                    'nilai' => (float) $v->nilai,
                    'diskon_maksimal' => $v->diskon_maksimal !== null ? (float) $v->diskon_maksimal : null,
                    'belanja_minimal' => (float) $v->belanja_minimal,
                    'kuota' => $v->kuota,
                    'terpakai' => $v->terpakai,
                    'batas_per_pengguna' => $v->batas_per_pengguna,
                    'mulai' => $v->berlaku_mulai?->format('Y-m-d\TH:i'),
                    'sampai' => $v->berlaku_sampai?->format('Y-m-d\TH:i'),
                    'aktif' => (bool) $v->aktif,
                    'status' => $status,
                ];
            });

        return Inertia::render('admin/voucher/index', [
            'voucher' => $voucher,
            'filter' => ['q' => $request->q ?? '', 'status' => $request->status ?? ''],
        ]);
    }

    public function store(Request $request)
    {
        Voucher::create($this->validasi($request));

        return back()->with('success', 'Voucher ditambahkan.');
    }

    public function update(Request $request, Voucher $voucher)
    {
        $voucher->update($this->validasi($request, $voucher));

        return back()->with('success', 'Voucher diperbarui.');
    }

    public function destroy(Voucher $voucher)
    {
        if ($voucher->terpakai > 0 || $voucher->pesanan()->exists()) {
            return back()->with('error', 'Voucher sudah pernah dipakai. Nonaktifkan saja agar riwayat pesanan tetap utuh.');
        }
        $voucher->delete();

        return back()->with('success', 'Voucher dihapus.');
    }

    private function validasi(Request $request, ?Voucher $voucher = null): array
    {
        $d = $request->validate([
            'kode' => ['required', 'string', 'max:40', 'regex:/^[A-Za-z0-9_-]+$/', Rule::unique('voucher', 'kode')->ignore($voucher?->id)],
            'jenis' => ['required', Rule::in(['persen', 'nominal', 'gratis_ongkir'])],
            'nilai' => ['nullable', 'numeric', 'min:0'],
            'diskon_maksimal' => ['nullable', 'numeric', 'min:0'],
            'belanja_minimal' => ['nullable', 'numeric', 'min:0'],
            'kuota' => ['nullable', 'integer', 'min:1'],
            'batas_per_pengguna' => ['required', 'integer', 'min:1', 'max:1000'],
            'berlaku_mulai' => ['required', 'date'],
            'berlaku_sampai' => ['required', 'date', 'after:berlaku_mulai'],
            'aktif' => ['boolean'],
        ]);

        $nilai = (float) ($d['nilai'] ?? 0);
        $galat = [];

        if ($d['jenis'] === 'persen' && ($nilai < 1 || $nilai > 100)) {
            $galat['nilai'] = 'Persen harus antara 1 dan 100.';
        }
        if ($d['jenis'] === 'nominal' && $nilai <= 0) {
            $galat['nilai'] = 'Nominal diskon harus lebih dari 0.';
        }
        if ($voucher && isset($d['kuota']) && (int) $d['kuota'] < $voucher->terpakai) {
            $galat['kuota'] = "Kuota tidak boleh di bawah jumlah yang sudah terpakai ({$voucher->terpakai}).";
        }
        if ($galat) {
            throw ValidationException::withMessages($galat);
        }

        $d['kode'] = strtoupper($d['kode']);
        $d['nilai'] = $d['jenis'] === 'gratis_ongkir' ? 0 : $nilai;
        $d['belanja_minimal'] = $d['belanja_minimal'] ?? 0;
        $d['aktif'] = $request->boolean('aktif');

        return $d;
    }
}
