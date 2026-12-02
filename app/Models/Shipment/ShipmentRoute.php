<?php

namespace App\Models\Shipment;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Master\Location;
use App\Models\CRM\Supplier;

class ShipmentRoute extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'shipment_id', 'sequence', 'transport_mode',
        'origin_location_id', 'destination_location_id', 'origin', 'destination',
        'departure_date', 'arrival_date', 'carrier_id', 'carrier_reference',
        'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = ['sequence' => 'integer', 'departure_date' => 'datetime', 'arrival_date' => 'datetime'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function shipment(): BelongsTo { return $this->belongsTo(Shipment::class); }

    public function originLocation(): BelongsTo { return $this->belongsTo(Location::class, 'origin_location_id'); }

    public function destinationLocation(): BelongsTo { return $this->belongsTo(Location::class, 'destination_location_id'); }

    public function carrier(): BelongsTo { return $this->belongsTo(Supplier::class, 'carrier_id'); }
    
}