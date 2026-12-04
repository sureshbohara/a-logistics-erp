<?php

namespace App\Models\Notification;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, MorphTo};
use App\Models\Auth\{Tenant, User};
use App\Traits\HasTenantAndAudit;
class Alert extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'user_id', 'alert_type', 'title', 'message', 'severity',
        'action_url', 'source_type', 'source_id', 'read_at', 'expires_at',
    ];

    protected $casts = [
        'read_at'    => 'datetime',
        'expires_at' => 'datetime',
        'severity'   => 'string',
    ];

    // ─── Relations ─────────────────────────────
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function source(): MorphTo
    {
        return $this->morphTo(null, 'source_type', 'source_id');
    }

    // ─── Accessors ─────────────────────────────
    public function getIsReadAttribute(): bool
    {
        return !is_null($this->read_at);
    }

    public function getIsExpiredAttribute(): bool
    {
        return $this->expires_at && $this->expires_at->isPast();
    }

    // ─── Scopes ────────────────────────────────
    public function scopeUnread(Builder $q): Builder
    {
        return $q->whereNull('read_at');
    }

    public function scopeRead(Builder $q): Builder
    {
        return $q->whereNotNull('read_at');
    }

    public function scopeForUser(Builder $q, string $userId): Builder
    {
        return $q->where('user_id', $userId);
    }

    public function scopeForCurrentUser(Builder $q): Builder
    {
        return $q->where('user_id', auth()->id());
    }

    public function scopeSeverity(Builder $q, string $severity): Builder
    {
        return $q->where('severity', $severity);
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->where(function ($q) {
            $q->whereNull('expires_at')
              ->orWhere('expires_at', '>', now());
        });
    }
}