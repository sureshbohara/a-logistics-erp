<?php

namespace App\Models\Shipment;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};

class ShipmentContainer extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'shipment_id', 'container_number', 'container_type',
        'seal_number', 'size', 'tare_weight', 'gross_weight', 'max_payload',
        'status', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'tare_weight' => 'decimal:3',
        'gross_weight' => 'decimal:3',
        'max_payload' => 'decimal:3',
        'status' => 'string',
    ];

    public function shipment(): BelongsTo { return $this->belongsTo(Shipment::class); }
    public function packages(): HasMany { return $this->hasMany(ShipmentPackage::class, 'container_id'); }
}