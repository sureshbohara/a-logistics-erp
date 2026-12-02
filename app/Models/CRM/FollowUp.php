<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Organization\Employee;

class FollowUp extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'lead_id', 'customer_id', 'employee_id', 'follow_up_type',
        'notes', 'outcome', 'scheduled_at', 'completed_at', 'next_follow_up',
        'status', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'scheduled_at' => 'datetime',
        'completed_at' => 'datetime',
        'next_follow_up' => 'datetime',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function lead(): BelongsTo { return $this->belongsTo(Lead::class); }

    public function customer(): BelongsTo { return $this->belongsTo(Customer::class); }

    public function employee(): BelongsTo { return $this->belongsTo(Employee::class); }


    public function scopePending(Builder $q): Builder { return $q->where('status', 'pending'); }
    
}