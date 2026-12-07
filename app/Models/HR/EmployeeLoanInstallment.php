<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\HasTenantAndAudit;

/**
 * Class EmployeeLoanInstallment
 *
 * Represents an installment of an employee loan.
 *
 * @package App\Models\HR
 */
class EmployeeLoanInstallment extends Model
{
    use HasUuids;
    use HasTenantAndAudit;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'tenant_id',
        'employee_loan_id',
        'installment_number',
        'due_date',
        'amount',
        'paid_amount',
        'status',
        'paid_at',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'installment_number' => 'integer',
        'due_date'           => 'date',
        'amount'             => 'decimal:2',
        'paid_amount'        => 'decimal:2',
        'status'             => 'string',
        'paid_at'            => 'datetime',
    ];

    /**
     * Get the loan.
     *
     * @return BelongsTo
     */
    public function loan(): BelongsTo
    {
        return $this->belongsTo(EmployeeLoan::class, 'employee_loan_id');
    }
}