<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BukaJasaRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Izin dicek di controller: hanya user tanpa profil editor.
        return true;
    }

    public function rules(): array
    {
        return [
            'displayName' => ['required', 'string', 'max:80'],
            'bio' => ['nullable', 'string', 'max:600'],
            'city' => ['nullable', 'string', 'max:60'],
            'skills' => ['nullable', 'array', 'max:12'],
            'skills.*' => ['string', 'max:40'],
        ];
    }

    public function messages(): array
    {
        return [
            'displayName.required' => 'Nama tampilan wajib diisi.',
            'displayName.max' => 'Nama tampilan maksimal 80 karakter.',
            'bio.max' => 'Bio maksimal 600 karakter.',
            'skills.max' => 'Maksimal 12 keahlian.',
        ];
    }
}
