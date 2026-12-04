<?php

namespace App\Models\Organization;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;


use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasActiveScope,    
    Filterable         
};

use App\Models\Auth\Tenant;

class Employee extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

   protected $fillable = [
    'tenant_id',
    'branch_id',
    'department_id',
    'designation_id',
    'employee_code',

    'first_name',
    'last_name',

    'email',
    'phone',
    'alternate_phone',

    'gender',
    'date_of_birth',
    'profile_image',

    'manager_id',
    'joining_date',
    'employment_type',

    'address',
    'emergency_contact',
    'status',

    'created_by',
    'updated_by',
];

    protected $casts = [
        'date_of_birth' => 'date',
        'joining_date' => 'date',
        'gender' => 'string',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }


    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }


    public function department(): BelongsTo { return $this->belongsTo(Department::class); }


    public function designation(): BelongsTo { return $this->belongsTo(Designation::class); }


    public function manager(): BelongsTo { return $this->belongsTo(Employee::class, 'manager_id'); }


    public function subordinates(): HasMany { return $this->hasMany(Employee::class, 'manager_id'); }


    public function documents(): HasMany { return $this->hasMany(EmployeeDocument::class); }


    public function bankDetails(): HasMany { return $this->hasMany(\App\Models\HR\EmployeeBankDetail::class); }

    public function salaries(): HasMany { return $this->hasMany(\App\Models\HR\EmployeeSalary::class); }


    public function leaveRequests(): HasMany { return $this->hasMany(\App\Models\HR\LeaveRequest::class); }


    public function attendances(): HasMany { return $this->hasMany(\App\Models\HR\Attendance::class); }

 

    public function getFullNameAttribute(): string
    {
        return trim("{$this->first_name} {$this->last_name}");
    }

    public function scopeActive(Builder $q): Builder { return $q->where('status', 'active'); }
}