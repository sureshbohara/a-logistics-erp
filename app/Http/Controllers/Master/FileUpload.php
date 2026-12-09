<?php

namespace App\Models\Master;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use App\Models\Auth\{Tenant, User};
use Illuminate\Support\Facades\Storage;

class FileUpload extends Model
{
    use HasUuids;

    protected $fillable = [
        'tenant_id', 'uploadable_type', 'uploadable_id',
        'file_name', 'original_name', 'mime_type', 'file_size',
        'disk', 'path', 'file_key', 'file_hash',
        'metadata', 'uploaded_by', 'uploaded_at',
    ];

    protected $casts = [
        'metadata' => 'array',
        'file_size' => 'integer',
        'uploaded_at' => 'datetime',
    ];

    public function tenant(): BelongsTo 
    { 
        return $this->belongsTo(Tenant::class); 
    }

    public function uploader(): BelongsTo 
    { 
        return $this->belongsTo(User::class, 'uploaded_by'); 
    }

    public function uploadable(): MorphTo 
    { 
        return $this->morphTo(); 
    }

    // Accessors
    public function getUrlAttribute(): string
    {
        return Storage::disk($this->disk ?? 'public')->url($this->path);
    }

    public function getFormattedSizeAttribute(): string
    {
        $bytes = $this->file_size;
        if ($bytes >= 1073741824) {
            return number_format($bytes / 1073741824, 2) . ' GB';
        } elseif ($bytes >= 1048576) {
            return number_format($bytes / 1048576, 2) . ' MB';
        } elseif ($bytes >= 1024) {
            return number_format($bytes / 1024, 2) . ' KB';
        }
        return $bytes . ' bytes';
    }

    public function getExtensionAttribute(): string
    {
        return pathinfo($this->original_name, PATHINFO_EXTENSION);
    }

    public function getIsImageAttribute(): bool
    {
        return str_starts_with($this->mime_type, 'image/');
    }

    public function getIsPdfAttribute(): bool
    {
        return $this->mime_type === 'application/pdf';
    }
}