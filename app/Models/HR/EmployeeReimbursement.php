<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Traits\{HasUuidRouteKey, HasTenantAndAudit, HasNumbering};

use App\Models\Auth\{Tenant, User};
use App\Models\Organization\{Employee, Currency};

/**
 * Class EmployeeReimbursement
 *
 * Represents an employee expense reimbursement claim.
 *
 * @package App\Models\HR
 */
class EmployeeReimbursement extends Model
{
    use HasUuids;
    use SoftDeletes;
    use HasUuidRouteKey;
    use HasTenantAndAudit;
    use HasNumbering;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'tenant_id',
        'employee_id',
        'reimbursement_number',
        'reimbursement_type',
        'amount',
        'currency_id',
        'base_amount',
        'expense_date',
        'description',
        'receipt_file_key',
        'status',
        'approved_by',
        'approved_at',
        'payroll_run_id',
        'created_by',
        'updated_by',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'amount'       => 'decimal:2',
        'base_amount'  => 'decimal:2',
        'expense_date' => 'date',
        'approved_at'  => 'datetime',
        'status'       => 'string',
    ];

    /**
     * Get the sequence document type.
     *
     * @return string
     */
    protected function getSequenceDocumentType(): string
    {
        return 'employee_reimbursement';
    }

    /**
     * Get the tenant.
     *
     * @return BelongsTo
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    /**
     * Get the employee.
     *
     * @return BelongsTo
     */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    /**
     * Get the currency.
     *
     * @return BelongsTo
     */
    public function currency(): BelongsTo
    {
        return $this->belongsTo(Currency::class);
    }

    /**
     * Get the approver.
     *
     * @return BelongsTo
     */
    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    /**
     * Get the linked payroll run.
     *
     * @return BelongsTo
     */
    public function payrollRun(): BelongsTo
    {
        return $this->belongsTo(PayrollRun::class);
    }
}