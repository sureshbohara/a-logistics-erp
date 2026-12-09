<?php

namespace App\Models\Notification;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Auth\{Tenant, User};
use App\Traits\HasTenantAndAudit;

class NotificationLog extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'user_id', 'channel', 'recipient', 'subject', 'body',
        'status', 'sent_at', 'failed_at', 'failure_reason', 'metadata',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
        'failed_at' => 'datetime',
        'metadata' => 'array',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }

    public function scopeSent(Builder $q): Builder { return $q->where('status', 'sent'); }
    public function scopeFailed(Builder $q): Builder { return $q->where('status', 'failed'); }
    public function scopePending(Builder $q): Builder { return $q->where('status', 'pending'); }
}