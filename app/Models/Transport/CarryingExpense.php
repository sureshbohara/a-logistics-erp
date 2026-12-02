<?php

namespace App\Models\Transport;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Organization\Currency;
use App\Models\Jobs\Job;

class CarryingExpense extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'carrying_operation_id', 'job_id', 'expense_type',
        'description', 'quantity', 'unit', 'unit_cost', 'amount',
        'currency_id', 'exchange_rate', 'base_amount', 'expense_date',
        'receipt_file_key', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'quantity' => 'decimal:3',
        'unit_cost' => 'decimal:2',
        'amount' => 'decimal:2',
        'exchange_rate' => 'decimal:6',
        'base_amount' => 'decimal:2',
        'expense_date' => 'date',
    ];

    public function carryingOperation(): BelongsTo { return $this->belongsTo(CarryingOperation::class); }

    public function job(): BelongsTo { return $this->belongsTo(Job::class); }

    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }
    
}