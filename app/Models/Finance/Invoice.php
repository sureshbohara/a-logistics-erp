<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};

use App\Traits\{
    HasUuidRouteKey,  
    HasTenantAndAudit,
    AuditTrait,
    HasNumbering, 
    HasApproval,
    HasCurrency,
    Filterable
};

use App\Models\Auth\Tenant;
use App\Models\Organization\{Branch, Currency};
use App\Models\CRM\Customer;
use App\Models\Jobs\Job;
use App\Models\Shipment\Shipment;
use App\Models\Customs\CustomsCase;
use App\Models\Master\PaymentTerm;

class Invoice extends Model
{
    
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit, AuditTrait;
    use HasNumbering, HasApproval, HasCurrency, Filterable;

    protected $fillable = [
        'tenant_id', 'branch_id', 'invoice_number', 'customer_id', 'job_id',
        'shipment_id', 'customs_case_id', 'invoice_date', 'due_date',
        'payment_term_id', 'currency_id', 'exchange_rate', 'subtotal',
        'discount_amount', 'tax_amount', 'total_amount', 'paid_amount',
        'balance_amount', 'base_total_amount', 'status', 'notes', 'terms',
        'journal_entry_id', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'invoice_date' => 'date',
        'due_date' => 'date',
        'exchange_rate' => 'decimal:6',
        'subtotal' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'paid_amount' => 'decimal:2',
        'balance_amount' => 'decimal:2',
        'base_total_amount' => 'decimal:2',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }

    public function customer(): BelongsTo { return $this->belongsTo(Customer::class); }

    public function job(): BelongsTo { return $this->belongsTo(Job::class); }

    public function shipment(): BelongsTo { return $this->belongsTo(Shipment::class); }

    public function customsCase(): BelongsTo { return $this->belongsTo(CustomsCase::class); }

    public function paymentTerm(): BelongsTo { return $this->belongsTo(PaymentTerm::class); }

    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }

    public function journalEntry(): BelongsTo { return $this->belongsTo(JournalEntry::class); }

    public function items(): HasMany { return $this->hasMany(InvoiceItem::class); }


    protected function getSequenceDocumentType(): string { return 'invoice'; }

    public function scopeUnpaid(Builder $q): Builder { return $q->whereIn('status', ['sent', 'partial', 'overdue']); }


    protected function getCustomAuditTags(): array
    {
        return ['Finance', 'Accounts Receivable'];
    }
    
}