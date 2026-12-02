<?php

namespace App\Models\Customs;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\HasTenantAndAudit;
use App\Models\Auth\User;
use App\Models\Organization\Currency;

class CustomsDeclaration extends Model
{
    use HasUuids, HasTenantAndAudit;

    protected $fillable = [
        'tenant_id', 'customs_case_id', 'declaration_number', 'declaration_date',
        'customs_reference', 'declared_value', 'currency_id', 'exchange_rate',
        'base_declared_value', 'declaration_status', 'submitted_by',
        'submitted_at', 'approved_by', 'approved_at', 'remarks',
        'created_by', 'updated_by',
    ];

    protected $casts = [
        'declaration_date' => 'date',
        'declared_value' => 'decimal:2',
        'exchange_rate' => 'decimal:6',
        'base_declared_value' => 'decimal:2',
        'declaration_status' => 'string',
        'submitted_at' => 'datetime',
        'approved_at' => 'datetime',
    ];

    public function customsCase(): BelongsTo { return $this->belongsTo(CustomsCase::class); }
    public function currency(): BelongsTo { return $this->belongsTo(Currency::class); }
    public function submittedBy(): BelongsTo { return $this->belongsTo(User::class, 'submitted_by'); }
    public function approvedBy(): BelongsTo { return $this->belongsTo(User::class, 'approved_by'); }
}