<?php

namespace App\Models\CRM;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\HasTenantAndAudit;
use App\Models\Master\ChargeCode;
use App\Models\Master\TaxRate;


class CustomerQuotationItem extends Model
{
    use HasUuids;
    use HasTenantAndAudit;

 
    protected $fillable = [
        'tenant_id',
        'quotation_id',
        'charge_code_id',
        'item_name',
        'description',
        'quantity',
        'unit',
        'unit_price',
        'discount',
        'tax_id',
        'tax_rate',
        'tax_amount',
        'total',
        'sort_order',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'quantity'   => 'decimal:3',
        'unit_price' => 'decimal:2',
        'discount'   => 'decimal:2',
        'tax_rate'   => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'total'      => 'decimal:2',
        'sort_order' => 'integer',
    ];

 
    public function quotation(): BelongsTo
    {
        return $this->belongsTo(CustomerQuotation::class, 'quotation_id');
    }

  
    public function chargeCode(): BelongsTo
    {
        return $this->belongsTo(ChargeCode::class);
    }

 
    public function tax(): BelongsTo
    {
        return $this->belongsTo(TaxRate::class, 'tax_id');
    }
}