<?php

namespace App\Models\Procurement;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\{HasTenantAndAudit, HasNumbering, CalculatesTotals};
use App\Models\Auth\Tenant;
use App\Models\Organization\{Branch, Currency};
use App\Models\CRM\Supplier;
use App\Models\Jobs\Job;

class SupplierQuotation extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit, HasNumbering, CalculatesTotals;

    protected $fillable = [
        'tenant_id', 'branch_id', 'quotation_number', 'request_id', 'supplier_id',
        'job_id', 'quotation_date', 'valid_until', 'currency_id', 'exchange_rate',
        'subtotal', 'tax_amount', 'discount_amount', 'total_amount',
        'delivery_terms', 'payment_terms', 'delivery_days', 'attachment_key',
        'status', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'quotation_date' => 'date',
        'valid_until' => 'date',
        'exchange_rate' => 'decimal:6',
        'subtotal' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'delivery_days' => 'integer',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }


    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }


    public function request(): BelongsTo { return $this->belongsTo(PurchaseRequest::class, 'request_id'); }


    public function supplier(): BelongsTo { return $this->belongsTo(Supplier::class); }

    public function job(): BelongsTo { return $this->belongsTo(Job::class); }

    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }
    

    public function items(): HasMany { return $this->hasMany(QuotationItem::class, 'quotation_id'); }


    protected function getSequenceDocumentType(): string { return 'supplier_quotation'; }
    
}