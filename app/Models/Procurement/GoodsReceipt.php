<?php

namespace App\Models\Procurement;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit,
    HasNumbering,
    Filterable,
    AuditTrait
};

use App\Models\Auth\{Tenant, User};
use App\Models\Organization\Branch;

class GoodsReceipt extends Model
{
    use HasUuids, SoftDeletes, HasUuidRouteKey, HasTenantAndAudit;
    use HasNumbering, Filterable, AuditTrait;

    protected $fillable = [
        'tenant_id',
        'branch_id',
        'receipt_number',
        'purchase_order_id',
        'received_by',
        'receipt_date',
        'delivery_note_number',
        'supplier_invoice_number',
        'remarks',
        'status',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'receipt_date' => 'date',
        'status'       => 'string',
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

    public function purchaseOrder(): BelongsTo
    {
        return $this->belongsTo(PurchaseOrder::class);
    }

    public function receivedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'received_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(GoodsReceiptItem::class);
    }

    // ─────────────────────────────────────────────────────────────
    // Trait Methods
    // ─────────────────────────────────────────────────────────────

    protected function getSequenceDocumentType(): string
    {
        return 'goods_receipt';
    }
}