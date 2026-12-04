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

class PaymentTerm extends Model
{
     use HasUuids, HasUuidRouteKey, HasTenantAndAudit;
    use HasActiveScope, Filterable;

    protected $fillable = [
        'tenant_id', 'term_name', 'term_code', 'due_days', 'discount_percentage',
        'discount_days', 'description', 'is_active', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'due_days' => 'integer',
        'discount_percentage' => 'decimal:2',
        'discount_days' => 'integer',
        'is_active' => 'boolean',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }
    
}