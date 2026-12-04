<?php

namespace App\Models\Customs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\{
    HasUuidRouteKey,
    HasTenantAndAudit
};

use App\Models\Organization\{Country, Currency};
use App\Models\Master\HsCode;

class CustomsItem extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'customs_case_id', 'item_sequence', 'item_description',
        'hs_code', 'hs_code_id', 'country_of_origin_id', 'quantity', 'unit',
        'unit_value', 'total_value', 'currency_id', 'gross_weight',
        'net_weight', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'item_sequence' => 'integer',
        'quantity' => 'decimal:3',
        'unit_value' => 'decimal:2',
        'total_value' => 'decimal:2',
        'gross_weight' => 'decimal:3',
        'net_weight' => 'decimal:3',
    ];

    public function customsCase(): BelongsTo { return $this->belongsTo(CustomsCase::class); }
    public function hsCodeRef(): BelongsTo { return $this->belongsTo(HsCode::class, 'hs_code_id'); }
    public function countryOfOrigin(): BelongsTo { return $this->belongsTo(Country::class, 'country_of_origin_id'); }
    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }
}