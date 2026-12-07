<?php

namespace App\Services\HR;

use App\Models\HR\{
    PayrollRun,
    PayrollItem,
    PayrollItemComponent,
    EmployeeSalary,
    Attendance,
    EmployeeLoan,
    EmployeeLoanInstallment,
    EmployeeReimbursement
};
use App\Models\Organization\Employee;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\{Auth, DB};

class PayrollService extends BaseService
{
    protected array $filterable = ['status', 'month', 'year', 'branch_id'];
    protected array $relations = ['branch', 'items.employee'];

    protected function model(): string
    {
        return PayrollRun::class;
    }

    public function create(array $data): Model
    {
        return DB::transaction(function () use ($data) {
            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['payroll_number'] = $data['payroll_number'] 
                ?? $this->generateUniquePayrollNumber($data['tenant_id']);
            $data['status'] = 'draft';

            $payroll = parent::create($data);
            $this->generateItems($payroll);
            
            $payroll->load('items');
            if ($payroll->items->isEmpty()) {
                throw new \Exception(
                    'No payroll items generated. Please ensure active employees have valid salary structures or pending reimbursements for ' . 
                    date('F Y', mktime(0, 0, 0, $data['month'], 1, $data['year'])) . '.'
                );
            }

            return $payroll;
        });
    }

    protected function generateUniquePayrollNumber(string $tenantId): string
    {
        $year = date('Y');
        $prefix = 'PAY-' . $year . '-';
        
        $lastPayroll = PayrollRun::where('tenant_id', $tenantId)
            ->where('payroll_number', 'like', $prefix . '%')
            ->withTrashed()
            ->orderBy('payroll_number', 'desc')
            ->first();

        if ($lastPayroll) {
            $lastNumber = (int) substr($lastPayroll->payroll_number, -5);
            $newNumber = str_pad($lastNumber + 1, 5, '0', STR_PAD_LEFT);
        } else {
            $newNumber = '00001';
        }

        return $prefix . $newNumber;
    }

    public function process(PayrollRun $payroll): PayrollRun
    {
        if ($payroll->status !== 'draft') {
            throw new \Exception('Only draft payrolls can be processed.');
        }

        $payroll->load('items');
        if ($payroll->items->isEmpty()) {
            throw new \Exception('Cannot process payroll: No employee salary items found.');
        }

        return DB::transaction(function () use ($payroll) {
            $totalGross = 0;
            $totalNet = 0;
            $totalDeduction = 0;

            foreach ($payroll->items as $item) {
                $totalGross     += (float) $item->gross_salary;
                $totalNet       += (float) $item->net_salary;
                $totalDeduction += (float) $item->total_deductions;
            }

            $payroll->update([
                'total_gross'     => $totalGross,
                'total_deduction' => $totalDeduction,
                'total_net'       => $totalNet,
                'status'          => 'processed',
            ]);

            return $payroll->refresh();
        });
    }

    public function markPaid(PayrollRun $payroll): PayrollRun
    {
        if (!in_array($payroll->status, ['processed', 'processing'])) {
            throw new \Exception('Only processed payrolls can be marked as paid.');
        }

        if ((float) $payroll->total_net <= 0) {
            throw new \Exception('Cannot mark as paid: Net pay is zero. Please check payroll items.');
        }

        return DB::transaction(function () use ($payroll) {
            $payroll->update(['status' => 'paid']);

            foreach ($payroll->items as $item) {
                $item->update(['payment_status' => 'paid']);
                
                if ((float) $item->loan_deduction > 0) {
                    $this->markLoanInstallmentAsPaid($item, $payroll);
                }
            }

            return $payroll->refresh();
        });
    }

    protected function markLoanInstallmentAsPaid(PayrollItem $item, PayrollRun $payroll): void
    {
        $loan = EmployeeLoan::where('employee_id', $item->employee_id)
            ->where('status', 'active')
            ->first();

        if (!$loan) {
            return;
        }

        $installment = EmployeeLoanInstallment::where('employee_loan_id', $loan->id)
            ->where('status', 'pending')
            ->whereMonth('due_date', $payroll->month)
            ->whereYear('due_date', $payroll->year)
            ->first();

        if ($installment) {
            $installment->update([
                'status'      => 'paid',
                'paid_amount' => $installment->amount,
                'paid_at'     => now(),
            ]);

            $loan->increment('paid_amount', $installment->amount);
            $loan->decrement('remaining_amount', $installment->amount);

            if ((float) $loan->remaining_amount <= 0.01) { 
                $loan->update(['status' => 'completed']);
            }
        }
    }

    protected function generateItems(PayrollRun $payroll): void
    {
        $employees = Employee::active()->get();
        $startDate = Carbon::create($payroll->year, $payroll->month, 1)->startOfMonth();
        $endDate   = $startDate->copy()->endOfMonth();

        foreach ($employees as $employee) {
            $this->generateItemForEmployee($payroll, $employee, $startDate, $endDate);
        }
    }

    protected function generateItemForEmployee(
        PayrollRun $payroll,
        Employee $employee,
        Carbon $startDate,
        Carbon $endDate
    ): void {
    
        $reimbursementsTotal = EmployeeReimbursement::where('employee_id', $employee->id)
            ->where('status', 'approved')
            ->whereNull('payroll_run_id') 
            ->sum('base_amount');

   
        $salaries = EmployeeSalary::where('employee_id', $employee->id)
            ->where('is_active', true)
            ->where('effective_from', '<=', $endDate)
            ->where(function ($q) use ($startDate) {
                $q->whereNull('effective_to')
                  ->orWhere('effective_to', '>=', $startDate);
            })
            ->with('component')
            ->get();

  
        if ($salaries->isEmpty() && $reimbursementsTotal == 0) {
            return; 
        }

        $totalEarnings = 0;
        $totalDeductions = 0;
        $basicSalary = 0;

        foreach ($salaries as $salary) {
            $amount = (float) $salary->amount;
            if ($salary->component->component_type === 'earning') {
                $totalEarnings += $amount;
                if (strtoupper($salary->component->component_code) === 'BASIC') {
                    $basicSalary = $amount;
                }
            } elseif ($salary->component->component_type === 'deduction') {
                $totalDeductions += $amount;
            }
        }

        $attendance = Attendance::where('employee_id', $employee->id)
            ->whereBetween('attendance_date', [$startDate, $endDate])
            ->get();

        $presentDays   = $attendance->whereIn('status', ['present', 'late', 'remote'])->count();
        $leaveDays     = $attendance->where('status', 'leave')->count();
        $holidayDays   = $attendance->where('status', 'holiday')->count();
        $absentDays    = $attendance->where('status', 'absent')->count();
        $halfDays      = $attendance->where('status', 'half_day')->count();
        $overtimeHours = $attendance->sum('overtime_hours');

        $overtimeAmount = 0;
        if ($basicSalary > 0 && $overtimeHours > 0) {
            $dailyRate = $basicSalary / 30;
            $hourlyRate = $dailyRate / 8;
            $overtimeAmount = round($hourlyRate * 1.5 * $overtimeHours, 2);
        }

        $activeLoan = EmployeeLoan::where('employee_id', $employee->id)
            ->where('status', 'active')
            ->first();
        $loanDeduction = $activeLoan ? (float) $activeLoan->installment_amount : 0;

        $grossSalary = $totalEarnings + $overtimeAmount + $reimbursementsTotal;
        $netSalary   = $grossSalary - $totalDeductions - $loanDeduction;

        $item = PayrollItem::create([
            'tenant_id'         => $payroll->tenant_id,
            'payroll_run_id'    => $payroll->id,
            'employee_id'       => $employee->id,
            'basic_salary'      => $basicSalary,
            'total_earnings'    => $totalEarnings + $reimbursementsTotal, 
            'total_deductions'  => $totalDeductions,
            'gross_salary'      => $grossSalary,
            'net_salary'        => $netSalary,
            'overtime_amount'   => $overtimeAmount,
            'leave_encashment'  => 0,
            'loan_deduction'    => $loanDeduction,
            'advance_deduction' => 0,
            'tax_amount'        => 0,
            'present_days'      => $presentDays,
            'leave_days'        => $leaveDays,
            'holiday_days'      => $holidayDays,
            'absent_days'       => $absentDays,
            'half_days'         => $halfDays,
            'overtime_hours'    => $overtimeHours,
            'payment_status'    => 'pending',
            'created_by'        => Auth::id(),
        ]);

        foreach ($salaries as $salary) {
            PayrollItemComponent::create([
                'tenant_id'           => $payroll->tenant_id,
                'payroll_item_id'     => $item->id,
                'salary_component_id' => $salary->salary_component_id,
                'component_name'      => $salary->component->component_name,
                'component_type'      => $salary->component->component_type,
                'amount'              => $salary->amount,
            ]);
        }

      
        if ($reimbursementsTotal > 0) {
            EmployeeReimbursement::where('employee_id', $employee->id)
                ->where('status', 'approved')
                ->whereNull('payroll_run_id')
                ->update([
                    'payroll_run_id' => $payroll->id,
                    'status'         => 'paid' 
                ]);
        }
    }

    public function getDropdownData(): array
    {
        return [
            'branches' => \App\Models\Organization\Branch::active()
                ->select('id', 'branch_name')
                ->get()
                ->map(fn($b) => [
                    'value' => (string) $b->id,
                    'label' => $b->branch_name,
                ])
                ->values(),
        ];
    }




    public function markItemPaid(PayrollRun $payroll, PayrollItem $item): PayrollItem
    {
        if ($payroll->status === 'draft') {
            throw new \Exception('Cannot mark item as paid. Please process the payroll first.');
        }

        if ($item->payment_status === 'paid') {
            throw new \Exception('This employee is already marked as paid.');
        }

        return DB::transaction(function () use ($item, $payroll) {
            $item->update(['payment_status' => 'paid']);
            if ((float) $item->loan_deduction > 0) {
                $this->markLoanInstallmentAsPaid($item, $payroll);
            }
            $pendingItemsCount = $payroll->items()->where('payment_status', '!=', 'paid')->count();
            
            if ($pendingItemsCount === 0 && $payroll->status !== 'paid') {
                $payroll->update(['status' => 'paid']);
            }

            return $item->refresh();
        });
    }

}