<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    AuditTrait,
    HasNumbering,
    HasCurrency,
    Filterable
};

use App\Models\Auth\Tenant;
use App\Models\Organization\{Branch, Currency};
use App\Models\CRM\{Customer, Supplier};

class Payment extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit, AuditTrait;
    use HasNumbering, HasCurrency, Filterable;

    protected $fillable = [
        'tenant_id',
        'branch_id',
        'payment_number',
        'payment_direction',
        'customer_id',
        'supplier_id',
        'payment_type',
        'payment_method',
        'reference_number',
        'amount',
        'currency_id',
        'exchange_rate',
        'base_amount',
        'allocated_amount',
        'unallocated_amount',
        'payment_date',
        'bank_name',
        'bank_account_number',
        'cheque_number',
        'cheque_date',
        'status',
        'notes',
        'journal_entry_id',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'amount'             => 'decimal:2',
        'exchange_rate'      => 'decimal:6',
        'base_amount'        => 'decimal:2',
        'allocated_amount'   => 'decimal:2',
        'unallocated_amount' => 'decimal:2',
        'payment_date'       => 'date',
        'cheque_date'        => 'date',
        'payment_direction'  => 'string',
        'status'             => 'string',
    ];

    // ─────────────────────────────────────────────────────────────
    // Relationships
    // ─────────────────────────────────────────────────────────────

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function currency(): BelongsTo
    {
        return $this->belongsTo(Currency::class);
    }

    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(JournalEntry::class);
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(PaymentAllocation::class);
    }

    // ─────────────────────────────────────────────────────────────
    // Trait Methods
    // ─────────────────────────────────────────────────────────────

    protected function getSequenceDocumentType(): string
    {
        return 'payment';
    }
}