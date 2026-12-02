<?php

namespace App\Models\Shipment;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};
use App\Models\Master\Currency; 
use App\Models\CRM\Supplier;
use App\Models\Jobs\Job;

class FreightCost extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'shipment_id', 'job_id', 'supplier_id', 'cost_type',
        'description', 'amount', 'currency_id', 'exchange_rate', 'base_amount',
        'cost_date', 'invoice_number', 'approved_by', 'approved_at',
        'status', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'exchange_rate' => 'decimal:6',
        'base_amount' => 'decimal:2',
        'cost_date' => 'date',
        'approved_at' => 'datetime',
        'status' => 'string',
    ];

 
    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function shipment(): BelongsTo { return $this->belongsTo(Shipment::class); }
    public function job(): BelongsTo { return $this->belongsTo(Job::class); }
    public function supplier(): BelongsTo { return $this->belongsTo(Supplier::class); }
    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); } 
    public function approvedBy(): BelongsTo { return $this->belongsTo(User::class, 'approved_by'); }


    public function getFormattedAmountAttribute(): string
    {
        $code = $this->currency?->code ?? 'USD';
        return "{$code} " . number_format($this->amount, 2);
    }

    public function getCostTypeLabelAttribute(): string
    {
        return ucwords(str_replace('_', ' ', $this->cost_type));
    }
}