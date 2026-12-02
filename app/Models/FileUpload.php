<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, MorphTo};

class FileUpload extends Model
{
    use HasUuids;

    protected $fillable = [
        'tenant_id', 'uploadable_type', 'uploadable_id', 'file_name', 'original_name',
        'mime_type', 'file_size', 'disk', 'path', 'file_key', 'file_hash',
        'metadata', 'uploaded_by', 'uploaded_at',
    ];

    protected $casts = ['metadata' => 'array', 'file_size' => 'integer', 'uploaded_at' => 'datetime'];

    public function uploadable(): MorphTo { return $this->morphTo(); }

    public function uploader(): BelongsTo { return $this->belongsTo(Auth\User::class, 'uploaded_by'); }
    
}