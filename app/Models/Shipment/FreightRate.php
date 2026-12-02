<?php

namespace App\Models\Shipment;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Organization\Currency;
use App\Models\Master\Location;
use App\Models\CRM\Supplier;

class FreightRate extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'supplier_id', 'shipment_mode', 'origin_location_id',
        'destination_location_id', 'container_type', 'rate_basis', 'rate',
        'min_charge', 'currency_id', 'transit_days', 'valid_from', 'valid_to',
        'is_active', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'shipment_mode' => 'string',
        'rate_basis' => 'string',
        'rate' => 'decimal:4',
        'min_charge' => 'decimal:2',
        'transit_days' => 'integer',
        'valid_from' => 'date',
        'valid_to' => 'date',
        'is_active' => 'boolean',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function supplier(): BelongsTo { return $this->belongsTo(Supplier::class); }

    public function originLocation(): BelongsTo { return $this->belongsTo(Location::class, 'origin_location_id'); }

    public function destinationLocation(): BelongsTo { return $this->belongsTo(Location::class, 'destination_location_id'); }

    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }


    public function scopeActive(Builder $q): Builder { return $q->where('is_active', true); }
    
    public function scopeForRoute(Builder $q, string $origin, string $dest): Builder
    {
        return $q->where('origin_location_id', $origin)->where('destination_location_id', $dest);
    }
}