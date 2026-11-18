<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class KirimPenawaranRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'price' => ['required', 'integer', 'min:10000', 'max:500000000'],
            'deliveryDays' => ['required', 'integer', 'min:1', 'max:90'],
            'revisions' => ['required', 'integer', 'min:0', 'max:10'],
            'revisionDays' => ['nullable', 'integer', 'min:0', 'max:7'],
            'includes' => ['nullable', 'array', 'max:10'],
            'includes.*' => ['string', 'max:80'],
            'note' => ['nullable', 'string', 'max:500'],
            'brief' => ['nullable', 'array'],
            'serviceId' => ['nullable', 'integer', 'exists:services,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'price.min' => 'Harga minimal Rp10.000.',
            'price.max' => 'Harga maksimal Rp500.000.000.',
            'deliveryDays.min' => 'Waktu pengerjaan minimal 1 hari.',
            'deliveryDays.max' => 'Waktu pengerjaan maksimal 90 hari.',
            'revisions.max' => 'Revisi maksimal 10 kali.',
        ];
    }
}
