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
use App\Models\Organization\Country;
use App\Models\Organization\Currency;
use App\Models\Master\PaymentTerm;

/**
 * Class Supplier
 *
 * Represents a supplier (vendor) in the CRM module.
 * Used across procurement, shipments, customs, and freight costs.
 *
 * @package App\Models\CRM
 */
class Supplier extends Model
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
        'supplier_code',
        'supplier_type',
        'company_name',
        'contact_person',
        'email',
        'phone',
        'alternate_phone',
        'pan_number',
        'vat_number',
        'address',
        'country_id',
        'currency_id',
        'payment_terms',
        'payment_term_id',
        'bank_name',
        'bank_account_name',
        'bank_account_number_encrypted',
        'status',
        'notes',
        'created_by',
        'updated_by',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'status' => 'string',
    ];

    /**
     * The attributes that should be hidden for arrays.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'bank_account_number_encrypted',
    ];

    /**
     * Get the tenant that owns the supplier.
     *
     * @return BelongsTo
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    /**
     * Get the supplier's country.
     *
     * @return BelongsTo
     */
    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

    /**
     * Get the supplier's currency.
     *
     * @return BelongsTo
     */
    public function currency(): BelongsTo
    {
        return $this->belongsTo(Currency::class);
    }

    /**
     * Get the supplier's payment term.
     *
     * @return BelongsTo
     */
    public function paymentTerm(): BelongsTo
    {
        return $this->belongsTo(PaymentTerm::class);
    }

    /**
     * Get all contacts for the supplier.
     *
     * @return HasMany
     */
    public function contacts(): HasMany
    {
        return $this->hasMany(SupplierContact::class);
    }

    /**
     * Get all services offered by the supplier.
     *
     * @return HasMany
     */
    public function services(): HasMany
    {
        return $this->hasMany(SupplierService::class);
    }

    /**
     * Get all documents for the supplier.
     *
     * @return HasMany
     */
    public function supplierDocuments(): HasMany
    {
        return $this->hasMany(SupplierDocument::class);
    }

    /**
     * Scope a query to only include active suppliers.
     *
     * @param  Builder $q
     * @return Builder
     */
    public function scopeActive(Builder $q): Builder
    {
        return $q->where('status', 'active');
    }
}