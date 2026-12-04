<?php

namespace App\Models\Notification;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, MorphTo};
use App\Traits\HasTenantAndAudit
use App\Models\Auth\Tenant;

class ActivityLog extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'user_id', 'event', 'subject_type', 'subject_id',
        'description', 'old_values', 'new_values', 'ip_address', 'user_agent',
        'url', 'method', 'tags', 'metadata',
    ];

    protected $casts = [
        'old_values' => 'array',
        'new_values' => 'array',
        'tags'       => 'array',
        'metadata'   => 'array',
    ];

    // ─── Relations ─────────────────────────────
    public function subject(): MorphTo
    {
        return $this->morphTo();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(\App\Models\Auth\User::class);
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    // ─── Scopes ────────────────────────────────
    public function scopeForEvent(Builder $q, string $event): Builder
    {
        return $q->where('event', $event);
    }

    public function scopeForSubject(Builder $q, string $type, string $id): Builder
    {
        return $q->where('subject_type', $type)->where('subject_id', $id);
    }

    public function scopeRecent(Builder $q, int $days = 7): Builder
    {
        return $q->where('created_at', '>=', now()->subDays($days));
    }
}