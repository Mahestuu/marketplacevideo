<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UnggahBuktiRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'amount' => ['required', 'integer', 'min:1000', 'max:500000000'],
            'senderName' => ['nullable', 'string', 'max:80'],
            'senderBank' => ['nullable', 'string', 'max:60'],
            'proof' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }

    public function messages(): array
    {
        return [
            'amount.required' => 'Nominal transfer wajib diisi.',
            'amount.min' => 'Nominal minimal Rp1.000.',
            'proof.required' => 'Bukti transfer wajib diunggah.',
            'proof.image' => 'Bukti harus berupa gambar.',
            'proof.max' => 'Ukuran bukti maksimal 5 MB.',
        ];
    }
}
