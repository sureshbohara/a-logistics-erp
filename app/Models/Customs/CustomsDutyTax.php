<?php

namespace App\Models\Customs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Organization\Currency;

class CustomsDutyTax extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'customs_case_id', 'customs_item_id', 'tax_type',
        'hs_code', 'taxable_value', 'tax_rate', 'rate_type', 'tax_amount',
        'currency_id', 'exchange_rate', 'base_tax_amount',
        'calculation_date', 'calculation_notes', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'taxable_value' => 'decimal:2',
        'tax_rate' => 'decimal:4',
        'tax_amount' => 'decimal:2',
        'exchange_rate' => 'decimal:6',
        'base_tax_amount' => 'decimal:2',
        'calculation_date' => 'date',
        'rate_type' => 'string',
    ];

    public function customsCase(): BelongsTo { return $this->belongsTo(CustomsCase::class); }
    public function customsItem(): BelongsTo { return $this->belongsTo(CustomsItem::class); }
    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }
}