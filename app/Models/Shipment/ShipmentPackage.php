<?php

namespace App\Models\Shipment;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};


class ShipmentPackage extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'shipment_id', 'container_id', 'package_type', 'quantity',
        'package_mark', 'length', 'width', 'height', 'weight', 'volume_cbm',
        'description', 'hs_code', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'length' => 'decimal:2',
        'width' => 'decimal:2',
        'height' => 'decimal:2',
        'weight' => 'decimal:3',
        'volume_cbm' => 'decimal:3',
    ];

    public function shipment(): BelongsTo { return $this->belongsTo(Shipment::class); }
    public function container(): BelongsTo { return $this->belongsTo(ShipmentContainer::class, 'container_id'); }
}