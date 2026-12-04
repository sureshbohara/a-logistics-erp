<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasActiveScope,    
    Filterable         
};

use App\Models\Auth\Tenant;
use App\Models\Organization\Employee;

class Attendance extends Model
{
    
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'tenant_id', 'employee_id', 'attendance_date', 'check_in_at',
        'check_out_at', 'worked_hours', 'overtime_hours', 'status',
        'check_in_ip', 'check_out_ip', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'attendance_date' => 'date',
        'check_in_at' => 'datetime',
        'check_out_at' => 'datetime',
        'worked_hours' => 'decimal:2',
        'overtime_hours' => 'decimal:2',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function employee(): BelongsTo { return $this->belongsTo(Employee::class); }

    public function scopePresent(Builder $q): Builder { return $q->where('status', 'present'); }
    public function scopeForDate(Builder $q, string $date): Builder { return $q->where('attendance_date', $date); }
    public function scopeForEmployee(Builder $q, string $employeeId): Builder { return $q->where('employee_id', $employeeId); }
}