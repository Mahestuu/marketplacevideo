<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SimpanLayananRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:120'],
            'categoryId' => ['required', 'integer', 'exists:categories,id'],
            'description' => ['required', 'string', 'max:2000'],
            'priceFrom' => ['required', 'numeric', 'min:1', 'max:999999999'],
            'deliveryDays' => ['required', 'integer', 'min:1', 'max:90'],
            'revisions' => ['required', 'integer', 'min:0', 'max:10'],
            'format' => ['required', 'in:short,long,keduanya'],
            'includes' => ['nullable', 'array', 'max:12'],
            'includes.*' => ['string', 'max:60'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul layanan wajib diisi.',
            'categoryId.required' => 'Kategori wajib dipilih.',
            'categoryId.exists' => 'Kategori tidak ditemukan.',
            'description.required' => 'Deskripsi wajib diisi.',
            'priceFrom.required' => 'Harga mulai wajib diisi.',
            'priceFrom.min' => 'Harga harus lebih dari nol.',
            'deliveryDays.required' => 'Estimasi hari wajib diisi.',
            'deliveryDays.max' => 'Estimasi maksimal 90 hari.',
            'revisions.max' => 'Revisi maksimal 10 kali.',
            'format.in' => 'Format harus short, long, atau keduanya.',
        ];
    }
}
