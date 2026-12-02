<?php

namespace App\Models\Shipment;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;

class SeaFreightDetail extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'shipment_id', 'shipping_line', 'vessel_name', 'voyage_number',
        'bill_of_lading_number', 'master_bl_number', 'house_bl_number',
        'container_count', 'container_type', 'loading_port', 'discharge_port',
        'transit_port', 'etd', 'eta', 'atd', 'ata', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'container_count' => 'integer',
        'etd' => 'datetime', 'eta' => 'datetime',
        'atd' => 'datetime', 'ata' => 'datetime',
    ];

    public function shipment(): BelongsTo { return $this->belongsTo(Shipment::class); }
}