<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;

class LeaveType extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'leave_code', 'leave_name', 'annual_quota', 'is_paid',
        'requires_approval', 'is_carry_forward', 'max_carry_forward_days',
        'is_active', 'description', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'annual_quota' => 'integer',
        'is_paid' => 'boolean',
        'requires_approval' => 'boolean',
        'is_carry_forward' => 'boolean',
        'max_carry_forward_days' => 'integer',
        'is_active' => 'boolean',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function balances(): HasMany { return $this->hasMany(LeaveBalance::class); }
    public function requests(): HasMany { return $this->hasMany(LeaveRequest::class); }

    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }
}