<?php

namespace App\Models\Jobs;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};
use App\Models\Organization\{Department, Employee};

class JobAssignment extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'job_id', 'employee_id', 'department_id', 'assigned_by',
        'assignment_type', 'assigned_at', 'due_date', 'completed_at',
        'status', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'assigned_at' => 'datetime',
        'due_date' => 'date',
        'completed_at' => 'datetime',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function job(): BelongsTo { return $this->belongsTo(Job::class); }

    public function employee(): BelongsTo { return $this->belongsTo(Employee::class); }

    public function department(): BelongsTo { return $this->belongsTo(Department::class); }

    public function assignedBy(): BelongsTo { return $this->belongsTo(User::class, 'assigned_by'); }


    public function scopePending(Builder $q): Builder { return $q->where('status', 'pending'); }
    
}