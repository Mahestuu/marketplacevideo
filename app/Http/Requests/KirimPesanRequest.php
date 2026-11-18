<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class KirimPesanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'body' => ['required', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'body.required' => 'Pesan tidak boleh kosong.',
            'body.max' => 'Pesan maksimal 2000 karakter.',
        ];
    }

    /**
     * Spasi saja bukan pesan. Diperiksa setelah validasi dasar supaya galatnya
     * tetap terbaca sebagai "tidak boleh kosong", bukan pelanggaran panjang.
     */
    public function after(): array
    {
        return [
            function ($validator) {
                if (trim((string) $this->input('body')) === '') {
                    $validator->errors()->add('body', 'Pesan tidak boleh kosong.');
                }
            },
        ];
    }
}
