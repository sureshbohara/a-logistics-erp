<?php

namespace App\Models\Finance;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\{Tenant, User};

class BankReconciliation extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'bank_account_id', 'statement_date',
        'statement_opening_balance', 'statement_closing_balance',
        'book_closing_balance', 'difference', 'status', 'notes',
        'completed_by', 'completed_at', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'statement_date' => 'date',
        'statement_opening_balance' => 'decimal:2',
        'statement_closing_balance' => 'decimal:2',
        'book_closing_balance' => 'decimal:2',
        'difference' => 'decimal:2',
        'completed_at' => 'datetime',
        'status' => 'string',
    ];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }

    public function bankAccount(): BelongsTo { return $this->belongsTo(BankAccount::class); }

    public function completedBy(): BelongsTo { return $this->belongsTo(User::class, 'completed_by'); }
    
}