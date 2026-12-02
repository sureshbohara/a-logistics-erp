<?php

namespace App\Models\Jobs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Organization\Employee;

class JobNote extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'job_id', 'employee_id', 'note_type', 'note',
        'is_internal', 'is_pinned', 'created_by', 'updated_by',
    ];

    protected $casts = ['is_internal' => 'boolean', 'is_pinned' => 'boolean'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }


    public function job(): BelongsTo { return $this->belongsTo(Job::class); }


    public function employee(): BelongsTo { return $this->belongsTo(Employee::class); }

    
}