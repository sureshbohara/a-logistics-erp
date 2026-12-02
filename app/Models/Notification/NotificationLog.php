<?php

namespace App\Models\Notification;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Auth\{Tenant, User};

class NotificationLog extends Model
{
    use HasUuids;

    protected $fillable = [
        'tenant_id', 'user_id', 'channel', 'recipient', 'subject', 'body',
        'status', 'sent_at', 'failed_at', 'failure_reason', 'metadata',
    ];

    protected $casts = [
        'sent_at'   => 'datetime',
        'failed_at' => 'datetime',
        'metadata'  => 'array',
        'status'    => 'string',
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

    // ─── Scopes ────────────────────────────────
    public function scopeSent(Builder $q): Builder
    {
        return $q->where('status', 'sent');
    }

    public function scopeFailed(Builder $q): Builder
    {
        return $q->where('status', 'failed');
    }

    public function scopePending(Builder $q): Builder
    {
        return $q->where('status', 'pending');
    }

    public function scopeChannel(Builder $q, string $channel): Builder
    {
        return $q->where('channel', $channel);
    }
}