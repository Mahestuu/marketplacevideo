<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Message extends Model
{
    use HasFactory;

    public const TIPE_TEKS = 'teks';
    public const TIPE_BRIEF = 'brief';
    public const TIPE_SISTEM = 'sistem';

    protected $fillable = [
        'conversation_id', 'sender_id', 'type', 'body', 'payload',
        'attachment_path', 'attachment_name', 'read_at',
    ];

    protected function casts(): array
    {
        return ['payload' => 'array', 'read_at' => 'datetime'];
    }

    public function conversation(): BelongsTo
    {
        return $this->belongsTo(Conversation::class);
    }

    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function isSistem(): bool
    {
        return $this->type === self::TIPE_SISTEM;
    }
}
