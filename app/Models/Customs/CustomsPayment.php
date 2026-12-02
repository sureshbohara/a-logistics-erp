<?php

namespace App\Models\Customs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Models\Organization\Currency;

class CustomsPayment extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'customs_case_id', 'payment_reference', 'payment_type',
        'amount', 'currency_id', 'exchange_rate', 'base_amount', 'payment_date',
        'payment_status', 'payment_method', 'bank_name', 'transaction_id',
        'receipt_file_key', 'remarks', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'exchange_rate' => 'decimal:6',
        'base_amount' => 'decimal:2',
        'payment_date' => 'date',
        'payment_status' => 'string',
    ];

    public function customsCase(): BelongsTo { return $this->belongsTo(CustomsCase::class); }
    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }
}