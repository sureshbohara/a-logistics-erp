<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Auth\Tenant;
use App\Models\Organization\Employee;
use App\Models\Organization\Branch;
use App\Models\Organization\Currency;
use App\Models\HR\SalaryComponent;
use App\Models\HR\PayrollRun;
use App\Models\HR\PayrollItem;
use App\Models\HR\PayrollItemComponent;
use App\Models\HR\EmployeeLoan;
use App\Models\HR\EmployeeLoanInstallment;
use App\Models\HR\EmployeeReimbursement;
use Illuminate\Support\Str;
use Carbon\Carbon;

class PayrollTestSeeder extends Seeder
{
    public function run(): void
    {
    
        $tenant = Tenant::where('code', 'ORG-001')->first();
        $branch = Branch::first() ?? Branch::create(['id' => Str::uuid(), 'tenant_id' => $tenant->id, 'branch_name' => 'Head Office']);
        $employee = Employee::first() ?? Employee::create([
            'id' => Str::uuid(), 'tenant_id' => $tenant->id, 'first_name' => 'Test', 'last_name' => 'Employee', 
            'employee_code' => 'EMP001', 'status' => 'active'
        ]);
        $currency = Currency::first() ?? Currency::create(['id' => Str::uuid(), 'code' => 'NPR', 'name' => 'Nepalese Rupee', 'is_active' => true]);

     
        $basicComponent = SalaryComponent::firstOrCreate(
            ['tenant_id' => $tenant->id, 'component_code' => 'BASIC'],
            ['component_name' => 'Basic Salary', 'component_type' => 'earning', 'is_active' => true]
        );

  
        $payroll = PayrollRun::create([
            'id' => Str::uuid(),
            'tenant_id' => $tenant->id,
            'branch_id' => $branch->id,
            'payroll_number' => 'PAY-' . date('Y') . '-00001',
            'month' => Carbon::now()->month,
            'year' => Carbon::now()->year,
            'payment_date' => Carbon::now()->addDays(5)->toDateString(),
            'total_gross' => 50000.00,
            'total_deduction' => 5000.00,
            'total_net' => 45000.00,
            'status' => 'draft',
            'remarks' => 'Test payroll run',
            'created_by' => $tenant->id,
        ]);

    
        $payrollItem = PayrollItem::create([
            'id' => Str::uuid(),
            'tenant_id' => $tenant->id,
            'payroll_run_id' => $payroll->id,
            'employee_id' => $employee->id,
            'basic_salary' => 40000.00,
            'total_earnings' => 50000.00,
            'total_deductions' => 5000.00,
            'gross_salary' => 50000.00,
            'net_salary' => 45000.00,
            'loan_deduction' => 0.00,
            'present_days' => 22.00,
            'payment_status' => 'pending',
            'created_by' => $tenant->id,
        ]);

     
        PayrollItemComponent::create([
            'id' => Str::uuid(),
            'tenant_id' => $tenant->id,
            'payroll_item_id' => $payrollItem->id,
            'salary_component_id' => $basicComponent->id,
            'component_name' => 'Basic Salary',
            'component_type' => 'earning',
            'amount' => 40000.00,
        ]);

 
        $loan = EmployeeLoan::create([
            'id' => Str::uuid(),
            'tenant_id' => $tenant->id,
            'employee_id' => $employee->id,
            'loan_number' => 'LOAN-' . date('Y') . '-00001',
            'loan_type' => 'loan',
            'principal_amount' => 60000.00,
            'interest_rate' => 0.00,
            'installment_count' => 6,
            'installment_amount' => 10000.00,
            'paid_amount' => 0.00,
            'remaining_amount' => 60000.00,
            'start_date' => Carbon::now()->toDateString(),
            'status' => 'active',
            'reason' => 'Personal emergency',
            'created_by' => $tenant->id,
        ]);


        for ($i = 1; $i <= 6; $i++) {
            EmployeeLoanInstallment::create([
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'employee_loan_id' => $loan->id,
                'installment_number' => $i,
                'due_date' => Carbon::now()->addMonths($i)->toDateString(),
                'amount' => 10000.00,
                'paid_amount' => 0.00,
                'status' => 'pending',
            ]);
        }


        EmployeeReimbursement::create([
            'id' => Str::uuid(),
            'tenant_id' => $tenant->id,
            'employee_id' => $employee->id,
            'reimbursement_number' => 'REIM-' . date('Y') . '-00001',
            'reimbursement_type' => 'travel',
            'amount' => 1500.00,
            'currency_id' => $currency->id,
            'base_amount' => 1500.00,
            'expense_date' => Carbon::now()->subDays(3)->toDateString(),
            'description' => 'Client meeting travel expense',
            'status' => 'pending',
            'created_by' => $tenant->id,
        ]);

        $this->command->info('✅ Payroll Test Data Seeded Successfully!');
    }
}