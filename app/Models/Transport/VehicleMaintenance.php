<?php

namespace App\Models\Transport;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Models\Organization\Currency;

class VehicleMaintenance extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'vehicle_id', 'maintenance_type', 'description',
        'service_provider', 'maintenance_date', 'next_service_date',
        'next_service_km', 'odometer_reading', 'total_cost', 'currency_id',
        'invoice_number', 'invoice_file_key', 'status', 'remarks',
        'created_by', 'updated_by',
    ];

    protected $casts = [
        'maintenance_date' => 'date',
        'next_service_date' => 'date',
        'next_service_km' => 'integer',
        'odometer_reading' => 'decimal:2',
        'total_cost' => 'decimal:2',
        'status' => 'string',
    ];

    public function vehicle(): BelongsTo { return $this->belongsTo(Vehicle::class); }

    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }
    
}