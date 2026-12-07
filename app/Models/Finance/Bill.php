<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany, MorphToMany};
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasNumbering,
    HasApproval,
    HasCurrency,
    Filterable,
    AuditTrait
};

use App\Models\Auth\Tenant;
use App\Models\Organization\{Branch, Currency};
use App\Models\CRM\Supplier;
use App\Models\Jobs\Job;
use App\Models\Master\PaymentTerm;

class Bill extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit, AuditTrait;
    use HasNumbering, HasApproval, HasCurrency, Filterable;

    protected $fillable = [
        'tenant_id', 'branch_id', 'bill_number', 'supplier_bill_number',
        'supplier_id', 'purchase_order_id', 'job_id', 'bill_date', 'due_date',
        'payment_term_id', 'currency_id', 'exchange_rate', 'subtotal',
        'discount_amount', 'tax_amount', 'total_amount', 'paid_amount',
        'balance_amount', 'base_total_amount', 'status', 'notes',
        'journal_entry_id', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'bill_date'         => 'date',
        'due_date'          => 'date',
        'exchange_rate'     => 'decimal:6',
        'subtotal'          => 'decimal:2',
        'discount_amount'   => 'decimal:2',
        'tax_amount'        => 'decimal:2',
        'total_amount'      => 'decimal:2',
        'paid_amount'       => 'decimal:2',
        'balance_amount'    => 'decimal:2',
        'base_total_amount' => 'decimal:2',
        'status'            => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }

    public function supplier(): BelongsTo { return $this->belongsTo(Supplier::class); }

    public function job(): BelongsTo { return $this->belongsTo(Job::class); }

    public function paymentTerm(): BelongsTo { return $this->belongsTo(PaymentTerm::class); }

    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }

    public function journalEntry(): BelongsTo { return $this->belongsTo(JournalEntry::class); }

    public function items(): HasMany { return $this->hasMany(BillItem::class); }
    

    public function payments(): MorphToMany
    {
        return $this->morphToMany(Payment::class, 'document', 'payment_allocations', 'document_id', 'payment_id');
    }

    protected function getSequenceDocumentType(): string { return 'bill'; }
    protected function getApprovalDocumentType(): string { return 'Bill'; }

    public function scopeUnpaid(Builder $query): Builder
    {
        return $query->whereIn('status', ['received', 'partial', 'overdue']);
    }
}