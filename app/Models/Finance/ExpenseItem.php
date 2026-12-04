<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};

class ExpenseItem extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'expense_id', 'item_description', 'quantity', 'unit',
        'unit_price', 'total', 'receipt_number', 'receipt_date',
        'receipt_file_key', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'quantity' => 'decimal:3',
        'unit_price' => 'decimal:2',
        'total' => 'decimal:2',
        'receipt_date' => 'date',
    ];

    public function expense(): BelongsTo { return $this->belongsTo(Expense::class); }
}