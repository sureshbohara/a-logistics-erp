<?php

namespace App\Models\Approval;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, Role};
use App\Models\Organization\Department;

class ApprovalStep extends Model
{
    use HasUuids;
    use HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'workflow_id', 'step_order', 'step_name', 'role_id',
        'department_id', 'specific_user_id', 'is_mandatory', 'min_amount',
        'max_amount', 'sla_hours', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'step_order' => 'integer',
        'is_mandatory' => 'boolean',
        'min_amount' => 'decimal:2',
        'max_amount' => 'decimal:2',
        'sla_hours' => 'integer',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function workflow(): BelongsTo
    {
        return $this->belongsTo(ApprovalWorkflow::class, 'workflow_id');
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }
}