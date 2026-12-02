<?php

namespace App\Models\Jobs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};
use App\Models\Organization\Department;

class JobChecklist extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'job_id', 'checklist_name', 'department_id', 'is_required',
        'status', 'completed_by', 'completed_at', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = ['is_required' => 'boolean', 'status' => 'string', 'completed_at' => 'datetime'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }


    public function job(): BelongsTo { return $this->belongsTo(Job::class); }


    public function department(): BelongsTo { return $this->belongsTo(Department::class); }


    public function completedBy(): BelongsTo { return $this->belongsTo(User::class, 'completed_by'); }

    
}