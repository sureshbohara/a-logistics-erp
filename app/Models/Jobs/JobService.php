<?php

namespace App\Models\Jobs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Organization\{Currency, Department};
use App\Models\Master\ChargeCode;

class JobService extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'job_id', 'charge_code_id', 'service_name', 'service_code',
        'department_id', 'estimated_cost', 'actual_cost', 'selling_price',
        'currency_id', 'status', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'estimated_cost' => 'decimal:2',
        'actual_cost' => 'decimal:2',
        'selling_price' => 'decimal:2',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }


    public function job(): BelongsTo { return $this->belongsTo(Job::class); }


    public function chargeCode(): BelongsTo { return $this->belongsTo(ChargeCode::class); }


    public function department(): BelongsTo { return $this->belongsTo(Department::class); }


    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }

    
}