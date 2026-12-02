<?php

namespace App\Models\Shipment;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;

class AirFreightDetail extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'shipment_id', 'airline_name', 'airline_code',
        'awb_number', 'master_awb_number', 'house_awb_number', 'flight_number',
        'airport_of_departure', 'airport_of_destination', 'chargeable_weight',
        'weight_charge', 'valuation_charge', 'flight_date', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'chargeable_weight' => 'decimal:3',
        'weight_charge' => 'decimal:2',
        'valuation_charge' => 'decimal:2',
        'flight_date' => 'datetime',
    ];

    public function shipment(): BelongsTo { return $this->belongsTo(Shipment::class); }
}