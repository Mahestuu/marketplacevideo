<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $primaryKey = 'key';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['key', 'value', 'type', 'label'];

    /** Nilai di-cast sesuai kolom type, bukan selalu string. */
    public function nilai(): mixed
    {
        return match ($this->type) {
            'int' => (int) $this->value,
            'bool' => filter_var($this->value, FILTER_VALIDATE_BOOLEAN),
            'json' => json_decode((string) $this->value, true),
            default => $this->value,
        };
    }

    public static function ambil(string $key, mixed $bawaan = null): mixed
    {
        $s = static::find($key);

        return $s ? $s->nilai() : $bawaan;
    }
}
