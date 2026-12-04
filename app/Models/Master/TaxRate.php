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

class TaxRate extends Model
{
  

    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'tenant_id', 'tax_name', 'tax_code', 'tax_type', 'rate',
        'calculation_method', 'is_compound', 'parent_tax_id',
        'effective_from', 'effective_to', 'is_active', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'rate' => 'decimal:4',
        'is_compound' => 'boolean',
        'effective_from' => 'date',
        'effective_to' => 'date',
        'is_active' => 'boolean',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }


    public function parentTax(): BelongsTo { return $this->belongsTo(TaxRate::class, 'parent_tax_id'); }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }
    
}