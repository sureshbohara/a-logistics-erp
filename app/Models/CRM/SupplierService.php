<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Organization\Country;

class SupplierService extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = ['tenant_id', 'supplier_id', 'service_type', 'description', 'country_id', 'is_active', 'created_by', 'updated_by'];
    protected $casts = ['is_active' => 'boolean'];

    public function supplier(): BelongsTo { return $this->belongsTo(Supplier::class); }


    public function country(): BelongsTo { return $this->belongsTo(Country::class); }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }

    
}