<?php

namespace App\Models;

use App\Services\RefundService;
use Illuminate\Database\Eloquent\Model;

class Refund extends Model
{
    protected $table = 'refund';

    protected $guarded = ['id'];

    protected $casts = [
        'item' => 'array', 'foto' => 'array',
        'rekening_bank' => 'encrypted', 'rekening_nomor' => 'encrypted', 'rekening_nama' => 'encrypted',
        'diputus_pada' => 'datetime', 'selesai_pada' => 'datetime',
    ];

    public function pesanan()
    {
        return $this->belongsTo(Pesanan::class);
    }

    public function pengguna()
    {
        return $this->belongsTo(User::class, 'pengguna_id');
    }

    public function tampilan(bool $admin = false): array
    {
        $a = [
            'id' => $this->id, 'nomor' => $this->nomor, 'status' => $this->status,
            'alasan' => RefundService::ALASAN[$this->alasan] ?? $this->alasan,
            'deskripsi' => $this->deskripsi, 'item' => $this->item,
            'nominal_diajukan' => (float) $this->nominal_diajukan,
            'solusi_diminta' => $this->solusi_diminta, 'solusi_final' => $this->solusi_final,
            'nominal_disetujui' => $this->nominal_disetujui !== null ? (float) $this->nominal_disetujui : null,
            'catatan_admin' => $this->catatan_admin, 'referensi' => $this->referensi_pengembalian,
            'tanggal' => $this->created_at?->locale('id')->isoFormat('D MMM YYYY, HH:mm'),
            'video' => route('refund.berkas', [$this->id, 'video']),
            'foto' => collect($this->foto)->keys()->map(fn ($i) => route('refund.berkas', [$this->id, 'foto', $i]))->all(),
        ];
        if ($admin) {
            $a['rekening'] = $this->solusi_diminta === 'refund'
                ? ['bank' => $this->rekening_bank, 'nomor' => $this->rekening_nomor, 'nama' => $this->rekening_nama] : null;
        }

        return $a;
    }
}
