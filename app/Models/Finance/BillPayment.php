<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;

class BillPayment extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = ['tenant_id', 'bill_id', 'payment_id', 'amount', 'created_by', 'updated_by'];
    protected $casts = ['amount' => 'decimal:2'];

    public function bill(): BelongsTo { return $this->belongsTo(Bill::class); }

    public function payment(): BelongsTo { return $this->belongsTo(Payment::class); }
    
}