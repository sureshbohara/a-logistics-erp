<?php

namespace App\Models\Transport;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Organization\Currency;


use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};

class FuelRecord extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'vehicle_id', 'trip_id', 'driver_id', 'fuel_type',
        'quantity_liters', 'price_per_liter', 'total_amount', 'currency_id',
        'odometer_reading', 'fuel_efficiency', 'fuel_date', 'supplier_name',
        'fuel_station', 'receipt_number', 'receipt_file_key', 'remarks',
        'created_by', 'updated_by',
    ];

    protected $casts = [
        'quantity_liters' => 'decimal:2',
        'price_per_liter' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'odometer_reading' => 'decimal:2',
        'fuel_efficiency' => 'decimal:2',
        'fuel_date' => 'date',
    ];

    public function vehicle(): BelongsTo { return $this->belongsTo(Vehicle::class); }
    public function trip(): BelongsTo { return $this->belongsTo(Trip::class); }
    public function driver(): BelongsTo { return $this->belongsTo(Driver::class); }
    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }
}