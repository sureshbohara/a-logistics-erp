<?php

namespace App\Models\Jobs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Organization\Currency;

class JobCost extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'job_id', 'cost_category', 'source_module',
        'source_record_id', 'source_record_type', 'description', 'amount',
        'currency_id', 'exchange_rate', 'base_amount', 'transaction_date',
        'status', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'exchange_rate' => 'decimal:6',
        'base_amount' => 'decimal:2',
        'transaction_date' => 'date',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }


    public function job(): BelongsTo { return $this->belongsTo(Job::class); }


    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }

    
}