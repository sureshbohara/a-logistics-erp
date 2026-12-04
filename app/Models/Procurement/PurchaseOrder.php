<?php

namespace App\Models\Procurement;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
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

use App\Models\Auth\{Tenant, User};
use App\Models\Organization\{Branch, Currency};
use App\Models\CRM\Supplier;
use App\Models\Jobs\Job;

class PurchaseOrder extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, AuditTrait, HasTenantAndAudit;
    use HasNumbering, HasApproval, HasCurrency, Filterable;

    protected $fillable = [
        'tenant_id',
        'branch_id',
        'po_number',
        'job_id',
        'supplier_id',
        'quotation_id',
        'request_id',
        'order_date',
        'expected_delivery_date',
        'currency_id',
        'exchange_rate',
        'subtotal',
        'discount_amount',
        'tax_amount',
        'shipping_amount',
        'total_amount',
        'payment_terms',
        'delivery_terms',
        'delivery_address',
        'status',
        'created_by',
        'approved_by',
        'approved_at',
        'updated_by',
    ];

    protected $casts = [
        'order_date'             => 'date',
        'expected_delivery_date' => 'date',
        'exchange_rate'          => 'decimal:6',
        'subtotal'               => 'decimal:2',
        'discount_amount'        => 'decimal:2',
        'tax_amount'             => 'decimal:2',
        'shipping_amount'        => 'decimal:2',
        'total_amount'           => 'decimal:2',
        'approved_at'            => 'datetime',
        'status'                 => 'string',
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

    public function job(): BelongsTo
    {
        return $this->belongsTo(Job::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function quotation(): BelongsTo
    {
        return $this->belongsTo(SupplierQuotation::class, 'quotation_id');
    }

    public function request(): BelongsTo
    {
        return $this->belongsTo(PurchaseRequest::class, 'request_id');
    }

    public function currency(): BelongsTo
    {
        return $this->belongsTo(Currency::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(PurchaseOrderItem::class);
    }

    // ─────────────────────────────────────────────────────────────
    // Trait Methods
    // ─────────────────────────────────────────────────────────────

    protected function getSequenceDocumentType(): string
    {
        return 'purchase_order';
    }

    protected function getApprovalDocumentType(): string
    {
        return 'PurchaseOrder';
    }

    // ─────────────────────────────────────────────────────────────
    // Scopes
    // ─────────────────────────────────────────────────────────────

    public function scopeApproved(Builder $q): Builder
    {
        return $q->where('status', 'approved');
    }
}