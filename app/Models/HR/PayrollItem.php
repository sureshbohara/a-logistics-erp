<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

use App\Traits\HasTenantAndAudit;
use App\Models\Auth\Tenant;
use App\Models\Organization\Employee;


class PayrollItem extends Model
{
    use HasUuids;
    use HasTenantAndAudit;

  
    protected $fillable = [
        'tenant_id',
        'payroll_run_id',
        'employee_id',
        'basic_salary',
        'total_earnings',
        'total_deductions',
        'gross_salary',
        'net_salary',
        'overtime_amount',
        'leave_encashment',
        'loan_deduction',
        'advance_deduction',
        'tax_amount',
        'present_days',
        'leave_days',
        'holiday_days',
        'absent_days',
        'half_days',
        'overtime_hours',
        'payment_status',
        'remarks',
        'created_by',
        'updated_by',
    ];

 
    protected $casts = [
        'basic_salary'      => 'decimal:2',
        'total_earnings'    => 'decimal:2',
        'total_deductions'  => 'decimal:2',
        'gross_salary'      => 'decimal:2',
        'net_salary'        => 'decimal:2',
        'overtime_amount'   => 'decimal:2',
        'leave_encashment'  => 'decimal:2',
        'loan_deduction'    => 'decimal:2',
        'advance_deduction' => 'decimal:2',
        'tax_amount'        => 'decimal:2',
        'present_days'      => 'decimal:2',
        'leave_days'        => 'decimal:2',
        'holiday_days'      => 'decimal:2',
        'absent_days'       => 'decimal:2',
        'half_days'         => 'decimal:2',
        'overtime_hours'    => 'decimal:2',
        'payment_status'    => 'string',
    ];

  
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

 
    public function payrollRun(): BelongsTo
    {
        return $this->belongsTo(PayrollRun::class);
    }

   
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }


    public function components(): HasMany
    {
        return $this->hasMany(PayrollItemComponent::class);
    }
}