<?php

namespace App\Http\Requests;

use App\Models\Category;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class SimpanKategoriRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Izin admin dicek lewat CategoryPolicy di controller.
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:60'],
            'parentId' => ['nullable', 'integer', 'exists:categories,id'],
            'icon' => ['nullable', 'string', 'max:40'],
            'sort' => ['nullable', 'integer', 'min:0'],
        ];
    }

    /**
     * Pohon kategori dua tingkat. Anak tidak boleh punya anak: tiga tingkat
     * membuat navigasi katalog tidak lagi bisa dipindai dalam satu layar.
     */
    public function after(): array
    {
        return [
            function (Validator $v) {
                $indukId = $this->input('parentId');

                if (blank($indukId)) {
                    return;
                }

                $induk = Category::find($indukId);

                if ($induk && $induk->parent_id !== null) {
                    $v->errors()->add('parentId',
                        'Subkategori tidak bisa punya subkategori lagi.');
                }
            },
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama kategori wajib diisi.',
            'name.max' => 'Nama kategori maksimal 60 karakter.',
            'parentId.exists' => 'Kategori induk tidak ditemukan.',
        ];
    }
}
