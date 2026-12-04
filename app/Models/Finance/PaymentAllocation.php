<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use App\Traits\HasTenantAndAudit;


class PaymentAllocation extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id',
        'payment_id',
        'document_type',
        'document_id',
        'amount',
        'created_by',
        'updated_by',
    ];

   
    protected $casts = [
        'amount' => 'decimal:2',
    ];

   
    public function payment(): BelongsTo
    {
        return $this->belongsTo(Payment::class);
    }


    public function document(): MorphTo
    {
        return $this->morphTo(null, 'document_type', 'document_id');
    }
}