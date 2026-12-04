<?php

namespace App\Models\Approval;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Auth\User;

class Approval extends Model
{
    use HasUuids;
    use HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'approval_request_id', 'step_id', 'approver_id',
        'decision', 'comments', 'decided_at', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'decided_at' => 'datetime',
        'decision' => 'string',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function approvalRequest(): BelongsTo
    {
        return $this->belongsTo(ApprovalRequest::class);
    }

    public function step(): BelongsTo
    {
        return $this->belongsTo(ApprovalStep::class);
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approver_id');
    }

    public function scopePending(Builder $q): Builder
    {
        return $q->where('decision', 'pending');
    }

    public function scopeApproved(Builder $q): Builder
    {
        return $q->where('decision', 'approved');
    }

    public function scopeRejected(Builder $q): Builder
    {
        return $q->where('decision', 'rejected');
    }

    public function scopeForApprover(Builder $q, string $userId): Builder
    {
        return $q->where('approver_id', $userId);
    }
}