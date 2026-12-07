<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Organization\Employee;

/**
 * Class FollowUp
 *
 * Represents a follow-up activity (call, meeting, email) with a lead or customer.
 *
 * @package App\Models\CRM
 */
class FollowUp extends Model
{
    use HasUuids;
    use HasTenantAndAudit;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'tenant_id',
        'lead_id',
        'customer_id',
        'employee_id',
        'follow_up_type',
        'notes',
        'outcome',
        'scheduled_at',
        'completed_at',
        'next_follow_up',
        'status',
        'created_by',
        'updated_by',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'scheduled_at'   => 'datetime',
        'completed_at'   => 'datetime',
        'next_follow_up' => 'datetime',
        'status'         => 'string',
    ];

    /**
     * Get the tenant that owns the follow-up.
     *
     * @return BelongsTo
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    /**
     * Get the lead associated with this follow-up.
     *
     * @return BelongsTo
     */
    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }

    /**
     * Get the customer associated with this follow-up.
     *
     * @return BelongsTo
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * Get the employee assigned to this follow-up.
     *
     * @return BelongsTo
     */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    /**
     * Scope a query to only include pending follow-ups.
     *
     * @param  Builder $q
     * @return Builder
     */
    public function scopePending(Builder $q): Builder
    {
        return $q->where('status', 'pending');
    }
}