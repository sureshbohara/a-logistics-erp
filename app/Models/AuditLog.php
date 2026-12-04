<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, MorphTo};
use App\Traits\HasTenantAndAudit;

class AuditLog extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $table = 'activity_logs'; 

    protected $fillable = [
        'tenant_id', 'user_id', 'subject_type', 'subject_id', 'event',
        'description', 'old_values', 'new_values', 'ip_address', 'user_agent',
        'url', 'method', 'tags', 'metadata',
    ];

    protected $casts = [
        'old_values' => 'array',
        'new_values' => 'array',
        'tags' => 'array',
        'metadata' => 'array',
    ];

    public function auditable(): MorphTo 
    { 
        return $this->morphTo(null, 'subject_type', 'subject_id'); 
    }

    public function subject(): MorphTo 
    { 
        return $this->morphTo(null, 'subject_type', 'subject_id'); 
    }


    public function user(): BelongsTo 
    { 
        return $this->belongsTo(\App\Models\Auth\User::class, 'user_id'); 
    }
}