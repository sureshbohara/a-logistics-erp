<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasActiveScope,
    Filterable
};

use App\Models\Auth\Tenant;
use App\Models\Organization\Branch;
use App\Models\Organization\Currency;
use App\Models\Organization\Employee;

/**
 * Class Lead
 *
 * Represents a potential customer (lead) in the sales pipeline.
 *
 * @package App\Models\CRM
 */
class Lead extends Model
{
    use HasUuids;
    use SoftDeletes;
    use HasUuidRouteKey;
    use HasTenantAndAudit;
    use HasActiveScope;
    use Filterable;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'tenant_id',
        'branch_id',
        'name',
        'company_name',
        'email',
        'phone',
        'source',
        'status',
        'estimated_value',
        'currency_id',
        'assigned_to',
        'notes',
        'converted_at',
        'converted_to_customer_id',
        'created_by',
        'updated_by',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'status'          => 'string',
        'estimated_value' => 'decimal:2',
        'converted_at'    => 'datetime',
    ];

    /**
     * Get the tenant that owns the lead.
     *
     * @return BelongsTo
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    /**
     * Get the branch of the lead.
     *
     * @return BelongsTo
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    /**
     * Get the currency of the lead's estimated value.
     *
     * @return BelongsTo
     */
    public function currency(): BelongsTo
    {
        return $this->belongsTo(Currency::class);
    }

    /**
     * Get the employee assigned to this lead.
     *
     * @return BelongsTo
     */
    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'assigned_to');
    }

    /**
     * Get the customer that this lead was converted to.
     *
     * @return BelongsTo
     */
    public function convertedCustomer(): BelongsTo
    {
        return $this->belongsTo(Customer::class, 'converted_to_customer_id');
    }

    /**
     * Get all follow-ups for this lead.
     *
     * @return HasMany
     */
    public function followUps(): HasMany
    {
        return $this->hasMany(FollowUp::class);
    }

    /**
     * Scope a query to only include active leads (not won/lost).
     *
     * @param  Builder $q
     * @return Builder
     */
    public function scopeActive(Builder $q): Builder
    {
        return $q->whereNotIn('status', ['won', 'lost']);
    }
}