<?php

namespace App\Models\Approval;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;

class ApprovalWorkflow extends Model
{
    use HasUuids;
    use HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'workflow_name', 'document_type', 'description',
        'is_active', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function steps(): HasMany
    {
        return $this->hasMany(ApprovalStep::class, 'workflow_id');
    }

    public function requests(): HasMany
    {
        return $this->hasMany(ApprovalRequest::class, 'workflow_id');
    }

    public function approvals(): HasMany
    {
        return $this->hasMany(Approval::class, 'workflow_id');
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->where('is_active', true);
    }

    public function scopeForDocument(Builder $q, string $type): Builder
    {
        return $q->where('document_type', $type);
    }
}