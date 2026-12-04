<?php

namespace App\Models\Master;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasActiveScope,    
    Filterable         
};

use App\Models\Auth\Tenant;
use App\Models\Organization\{Currency, Department};

class ChargeCode extends Model
{

    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'tenant_id', 'department_id', 'charge_code', 'charge_name', 'charge_type',
        'service_type', 'unit', 'default_price', 'currency_id', 'tax_id',
        'revenue_account_id', 'cost_account_id', 'is_active', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'default_price' => 'decimal:2',
        'charge_type' => 'string',
        'is_active' => 'boolean',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function department(): BelongsTo { return $this->belongsTo(Department::class); }

    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }

    public function tax(): BelongsTo { return $this->belongsTo(TaxRate::class, 'tax_id'); }

    public function revenueAccount(): BelongsTo { return $this->belongsTo(\App\Models\Finance\ChartOfAccount::class, 'revenue_account_id'); }


    public function costAccount(): BelongsTo { return $this->belongsTo(\App\Models\Finance\ChartOfAccount::class, 'cost_account_id'); }



    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }


    public function scopeRevenue(Builder $q): Builder { return $q->whereIn('charge_type', ['revenue', 'both']); }


    public function scopeCost(Builder $q): Builder { return $q->whereIn('charge_type', ['cost', 'both']); }
    
}