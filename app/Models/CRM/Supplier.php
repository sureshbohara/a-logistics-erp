<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasActiveScope,    
    Filterable         
};

use App\Models\Auth\Tenant;
use App\Models\Organization\{Country, Currency};
use App\Models\Master\PaymentTerm;

class Supplier extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'tenant_id', 'supplier_code', 'supplier_type', 'company_name', 'contact_person',
        'email', 'phone', 'alternate_phone', 'pan_number', 'vat_number', 'address',
        'country_id', 'currency_id', 'payment_terms', 'payment_term_id',
        'bank_name', 'bank_account_name', 'bank_account_number_encrypted',
        'status', 'notes', 'created_by', 'updated_by',
    ];

    protected $casts = ['status' => 'string'];
    protected $hidden = ['bank_account_number_encrypted'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }


    public function country(): BelongsTo { return $this->belongsTo(Country::class); }


    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }


    public function paymentTerm(): BelongsTo { return $this->belongsTo(PaymentTerm::class); }



    public function contacts(): HasMany { return $this->hasMany(SupplierContact::class); }


    public function services(): HasMany { return $this->hasMany(SupplierService::class); }


 
    public function supplierDocuments(): HasMany
    {
     return $this->hasMany(SupplierDocument::class);
    }


    

    public function scopeActive(Builder $q): Builder { return $q->where('status', 'active'); }
}