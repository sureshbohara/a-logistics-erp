<?php

namespace App\Models\Shipment;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;

class LandFreightDetail extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'shipment_id', 'carrier_name', 'vehicle_number', 'driver_name',
        'driver_phone', 'driver_license', 'consignment_number', 'lr_number',
        'border_point', 'route_details', 'departure_date', 'arrival_date',
        'created_by', 'updated_by',
    ];

    protected $casts = ['departure_date' => 'datetime', 'arrival_date' => 'datetime'];

    public function shipment(): BelongsTo { return $this->belongsTo(Shipment::class); }
}