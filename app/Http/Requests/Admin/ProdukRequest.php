<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProdukRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // izin dicek di middleware controller
    }

    public function rules(): array
    {
        $rules = [
            'kategori_id' => ['required', 'exists:kategori,id'],
            'nama' => ['required', 'string', 'max:200'],
            'merek' => ['nullable', 'string', 'max:100'],
            'deskripsi' => ['nullable', 'string'],
            'spesifikasi' => ['nullable', 'array'],
            'spesifikasi.jenis' => ['nullable', 'string', 'max:50'],
            'spesifikasi.hasil_akhir' => ['nullable', 'string', 'max:50'],
            'spesifikasi.daya_sebar' => ['nullable', 'string', 'max:50'],
            'spesifikasi.waktu_kering' => ['nullable', 'string', 'max:100'],
            'unggulan' => ['boolean'],
            'aktif' => ['boolean'],
            'gambar_lama' => ['nullable', 'array'],
            'gambar_lama.*' => ['string'],
            'gambar_baru' => ['nullable', 'array', 'max:5'],
            'gambar_baru.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'varian' => ['required', 'array', 'min:1'],
            'varian.*.id' => ['nullable', 'integer'],
            'varian.*.sku' => ['required', 'string', 'max:60', 'distinct'],
            'varian.*.nama_warna' => ['nullable', 'string', 'max:80'],
            'varian.*.kode_warna' => ['nullable', 'string', 'max:50'],
            'varian.*.warna_hex' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'varian.*.label_ukuran' => ['nullable', 'string', 'max:30'],
            'varian.*.harga' => ['required', 'numeric', 'min:0'],
            'varian.*.harga_coret' => ['nullable', 'numeric', 'min:0'],
            'varian.*.harga_modal' => ['nullable', 'numeric', 'min:0'],
            'varian.*.berat_gram' => ['required', 'integer', 'min:1'],
            'varian.*.stok' => ['nullable', 'integer', 'min:0'],
            'varian.*.stok_minimum' => ['nullable', 'integer', 'min:0'],
            'varian.*.aktif' => ['boolean'],
        ];

        // SKU unik (abaikan varian itu sendiri saat edit)
        foreach ($this->input('varian', []) as $i => $row) {
            if (is_int($i)) {
                $rules["varian.$i.sku"] = ['required', 'string', 'max:60',
                    Rule::unique('varian_produk', 'sku')->ignore($row['id'] ?? null)];
            }
        }

        return $rules;
    }
}
