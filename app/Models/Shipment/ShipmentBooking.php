<?php

namespace App\Models\Shipment;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\CRM\Supplier;

class ShipmentBooking extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'shipment_id', 'booking_number', 'carrier_id',
        'carrier_reference', 'booking_date', 'departure_date', 'arrival_date',
        'origin_port', 'destination_port', 'origin_airport', 'destination_airport',
        'booking_status', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'booking_date' => 'date',
        'departure_date' => 'datetime',
        'arrival_date' => 'datetime',
        'booking_status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function shipment(): BelongsTo { return $this->belongsTo(Shipment::class); }

    public function carrier(): BelongsTo { return $this->belongsTo(Supplier::class, 'carrier_id'); }
    
}