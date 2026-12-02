<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Organization\Employee;

class LeaveBalance extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'employee_id', 'leave_type_id', 'year',
        'allocated', 'used', 'pending', 'available', 'carried_forward',
        'created_by', 'updated_by',
    ];

    protected $casts = [
        'year' => 'integer',
        'allocated' => 'decimal:2',
        'used' => 'decimal:2',
        'pending' => 'decimal:2',
        'available' => 'decimal:2',
        'carried_forward' => 'decimal:2',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function employee(): BelongsTo { return $this->belongsTo(Employee::class); }
    public function leaveType(): BelongsTo { return $this->belongsTo(LeaveType::class); }
}