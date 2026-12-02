<?php

namespace App\Models\Procurement;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};
use App\Models\Organization\Currency;
use App\Models\CRM\Supplier;
use App\Models\Jobs\Job;

class ProcurementExpense extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'job_id', 'supplier_id', 'purchase_order_id', 'expense_type',
        'description', 'amount', 'currency_id', 'exchange_rate', 'base_amount',
        'expense_date', 'receipt_file_key', 'approved_by', 'approved_at',
        'status', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'exchange_rate' => 'decimal:6',
        'base_amount' => 'decimal:2',
        'expense_date' => 'date',
        'approved_at' => 'datetime',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }


    public function job(): BelongsTo { return $this->belongsTo(Job::class); }


    public function supplier(): BelongsTo { return $this->belongsTo(Supplier::class); }

    public function purchaseOrder(): BelongsTo { return $this->belongsTo(PurchaseOrder::class); }

    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }

    public function approvedBy(): BelongsTo { return $this->belongsTo(User::class, 'approved_by'); }

    
}