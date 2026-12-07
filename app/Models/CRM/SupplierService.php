<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\HasTenantAndAudit;
use App\Models\Organization\Country;

/**
 * Class SupplierService
 *
 * Represents a service offered by a supplier (e.g., freight, customs, warehouse).
 *
 * @package App\Models\CRM
 */
class SupplierService extends Model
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
        'supplier_id',
        'service_type',
        'description',
        'country_id',
        'is_active',
        'created_by',
        'updated_by',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Get the supplier that owns this service.
     *
     * @return BelongsTo
     */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    /**
     * Get the country where this service is offered.
     *
     * @return BelongsTo
     */
    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

    /**
     * Scope a query to only include active services.
     *
     * @param  Builder $q
     * @return Builder
     */
    public function scopeActive(Builder $q): Builder
    {
        return $q->where('is_active', true);
    }
}