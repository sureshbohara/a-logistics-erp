<?php

namespace App\Models\Jobs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};

class JobClosure extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id',
        'job_id',
        'closed_by',
        'closure_date',
        'finance_verified',
        'operations_verified',
        'total_revenue',
        'total_cost',
        'profit',
        'outstanding_amount',
        'closure_remarks',
        'approved_by',
        'approved_at',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'closure_date' => 'date',
        'finance_verified' => 'boolean',
        'operations_verified' => 'boolean',
        'total_revenue' => 'decimal:2',
        'total_cost' => 'decimal:2',
        'profit' => 'decimal:2',
        'outstanding_amount' => 'decimal:2',
        'approved_at' => 'datetime',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function job(): BelongsTo
    {
        return $this->belongsTo(Job::class);
    }

    public function closedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'closed_by');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
