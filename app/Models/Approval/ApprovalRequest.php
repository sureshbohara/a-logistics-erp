<?php

namespace App\Models\Approval;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany, MorphTo};
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};

class ApprovalRequest extends Model
{
    use HasUuids;
    use HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'workflow_id', 'document_type', 'document_id',
        'requested_by', 'current_step_id', 'status', 'remarks',
        'submitted_at', 'completed_at', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
        'completed_at' => 'datetime',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function workflow(): BelongsTo
    {
        return $this->belongsTo(ApprovalWorkflow::class, 'workflow_id');
    }

    public function requestedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    public function currentStep(): BelongsTo
    {
        return $this->belongsTo(ApprovalStep::class, 'current_step_id');
    }

    public function approvals(): HasMany
    {
        return $this->hasMany(Approval::class, 'approval_request_id');
    }

    public function document(): MorphTo
    {
        return $this->morphTo(null, 'document_type', 'document_id');
    }

    public function scopePending(Builder $q): Builder
    {
        return $q->whereIn('status', ['pending', 'in_progress']);
    }
}