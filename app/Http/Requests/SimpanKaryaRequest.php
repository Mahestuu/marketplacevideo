<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SimpanKaryaRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Izin kepemilikan dicek di controller; di sini cukup bentuk data.
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:120'],
            'videoUrl' => ['required', 'url', 'max:500'],
            'format' => ['required', 'in:short,long'],
            'durationSeconds' => ['nullable', 'integer', 'min:1', 'max:36000'],
            'categoryId' => ['nullable', 'integer', 'exists:categories,id'],
            'description' => ['nullable', 'string', 'max:300'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul karya wajib diisi.',
            'title.max' => 'Judul maksimal 120 karakter.',
            'videoUrl.required' => 'Tautan video wajib diisi.',
            'videoUrl.url' => 'Tautan video harus berupa alamat yang sah.',
            'format.required' => 'Format wajib dipilih.',
            'format.in' => 'Format harus short atau long.',
            'durationSeconds.integer' => 'Durasi harus berupa angka detik.',
            'description.max' => 'Deskripsi maksimal 300 karakter.',
        ];
    }
}
