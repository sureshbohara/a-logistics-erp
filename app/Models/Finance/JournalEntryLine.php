<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\{HasTenantAndAudit, HasUuidRouteKey, AuditTrait};


class JournalEntryLine extends Model
{
    use HasUuids, HasUuidRouteKey, HasTenantAndAudit, AuditTrait;

    protected $fillable = [
        'tenant_id', 'journal_entry_id', 'account_id', 'cost_center_id',
        'description', 'debit', 'credit', 'base_debit', 'base_credit', 'sort_order',
        'created_by', 'updated_by',
    ];

    protected $casts = [
        'debit' => 'decimal:2',
        'credit' => 'decimal:2',
        'base_debit' => 'decimal:2',
        'base_credit' => 'decimal:2',
        'sort_order' => 'integer',
    ];

    public function journalEntry(): BelongsTo { 
        return $this->belongsTo(JournalEntry::class); 
    }

    public function account(): BelongsTo { 
        return $this->belongsTo(ChartOfAccount::class, 'account_id'); 
    }
}