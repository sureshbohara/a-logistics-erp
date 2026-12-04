<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\HasTenantAndAudit;
use App\Traits\HasNumbering;
use App\Models\Auth\Tenant;
use App\Models\Organization\Branch;
use App\Models\Organization\Currency;
use App\Models\CRM\Supplier;


class DebitNote extends Model
{
    use HasUuids, SoftDeletes, HasTenantAndAudit, HasNumbering;

  
    protected $fillable = [
        'tenant_id',
        'branch_id',
        'debit_note_number',
        'supplier_id',
        'bill_id',
        'debit_note_date',
        'currency_id',
        'exchange_rate',
        'subtotal',
        'tax_amount',
        'total_amount',
        'applied_amount',
        'balance_amount',
        'status',
        'reason',
        'journal_entry_id',
        'created_by',
        'updated_by',
    ];

  
    protected $casts = [
        'debit_note_date' => 'date',
        'exchange_rate'   => 'decimal:6',
        'subtotal'        => 'decimal:2',
        'tax_amount'      => 'decimal:2',
        'total_amount'    => 'decimal:2',
        'applied_amount'  => 'decimal:2',
        'balance_amount'  => 'decimal:2',
        'status'          => 'string',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

 
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

  
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

 
    public function bill(): BelongsTo
    {
        return $this->belongsTo(Bill::class);
    }

 
    public function currency(): BelongsTo
    {
        return $this->belongsTo(Currency::class);
    }

 
    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(JournalEntry::class);
    }

 
    protected function getSequenceDocumentType(): string
    {
        return 'debit_note';
    }
}