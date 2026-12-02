<?php

namespace App\Models\Transport;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};
use App\Models\Organization\Employee;

class CarryingAssignment extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'carrying_operation_id', 'employee_id', 'assigned_by',
        'assignment_role', 'assigned_at', 'completed_at', 'hours_worked',
        'rate_per_hour', 'total_amount', 'status', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'assigned_at' => 'datetime',
        'completed_at' => 'datetime',
        'hours_worked' => 'decimal:2',
        'rate_per_hour' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'status' => 'string',
    ];

    public function carryingOperation(): BelongsTo { return $this->belongsTo(CarryingOperation::class); }

    public function employee(): BelongsTo { return $this->belongsTo(Employee::class); }

    public function assignedBy(): BelongsTo { return $this->belongsTo(User::class, 'assigned_by'); }
    
}