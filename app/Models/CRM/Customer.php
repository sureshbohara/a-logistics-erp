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
use App\Models\Organization\Employee;
use App\Models\Master\PaymentTerm;


class Customer extends Model
{
    use HasUuids;
    use SoftDeletes;
    use HasUuidRouteKey;
    use HasTenantAndAudit;
    use HasActiveScope;
    use Filterable;

  
    protected $fillable = [
        'tenant_id',
        'customer_code',
        'customer_type',
        'company_name',
        'contact_person',
        'email',
        'phone',
        'alternate_phone',
        'pan_number',
        'vat_number',
        'billing_address',
        'shipping_address',
        'country_id',
        'credit_limit',
        'payment_terms',
        'payment_term_id',
        'currency_id',
        'assigned_sales_person_id',
        'status',
        'notes',
        'created_by',
        'updated_by',
    ];

  
    protected $casts = [
        'credit_limit' => 'decimal:2',
        'status'       => 'string',
    ];

  
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    
    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

  
    public function paymentTerm(): BelongsTo
    {
        return $this->belongsTo(PaymentTerm::class);
    }

 
    public function currency(): BelongsTo
    {
        return $this->belongsTo(Currency::class);
    }

  
    public function assignedSalesPerson(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'assigned_sales_person_id');
    }

 
    public function contacts(): HasMany
    {
        return $this->hasMany(CustomerContact::class);
    }

    public function addresses(): HasMany
    {
        return $this->hasMany(CustomerAddress::class);
    }

  
    public function customerDocuments(): HasMany
    {
        return $this->hasMany(CustomerDocument::class);
    }

   
    public function quotations(): HasMany
    {
        return $this->hasMany(CustomerQuotation::class);
    }

   
    public function followUps(): HasMany
    {
        return $this->hasMany(FollowUp::class);
    }

   
    public function scopeActive(Builder $q): Builder
    {
        return $q->where('status', 'active');
    }

 
    public function scopeCorporate(Builder $q): Builder
    {
        return $q->where('customer_type', 'corporate');
    }
}