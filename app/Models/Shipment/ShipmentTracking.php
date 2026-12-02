<?php

namespace App\Models\Shipment;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;

class ShipmentTracking extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'shipment_id', 'tracking_number', 'event_type', 'status',
        'location', 'country', 'latitude', 'longitude', 'description',
        'event_date', 'source', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'latitude' => 'decimal:7',
        'longitude' => 'decimal:7',
        'event_date' => 'datetime',
    ];

    public function shipment(): BelongsTo 
    { 
        return $this->belongsTo(Shipment::class); 
    }

    public function getMapsUrlAttribute(): ?string
    {
        if (!$this->latitude || !$this->longitude) return null;
        return "https://www.google.com/maps?q={$this->latitude},{$this->longitude}";
    }


    public function getFormattedCoordinatesAttribute(): ?string
    {
        if (!$this->latitude || !$this->longitude) return null;
        return number_format($this->latitude, 4) . ', ' . number_format($this->longitude, 4);
    }
}