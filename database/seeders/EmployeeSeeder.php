<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Organization\Branch;
use App\Models\Organization\Department;
use App\Models\Organization\Designation;
use App\Models\Organization\Employee;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class EmployeeSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        $headOffice = Branch::where('is_head_office', true)->first();

        if (!$tenant || !$headOffice) {
            $this->command->error('❌ Tenant or Head Office not found.');
            return;
        }

        $employees = [
            [
                'employee_code' => 'EMP-001',
                'first_name' => 'Ram',
                'last_name' => 'Shrestha',
                'email' => 'ram@company.com',
                'phone' => '9800000001',
                'department_code' => 'ADMIN',
                'designation_code' => 'CEO',
                'joining_date' => '2020-01-01',
            ],
            [
                'employee_code' => 'EMP-002',
                'first_name' => 'Sita',
                'last_name' => 'Gurung',
                'email' => 'sita@company.com',
                'phone' => '9800000002',
                'department_code' => 'FINANCE',
                'designation_code' => 'ACCOUNTANT',
                'joining_date' => '2021-03-15',
            ],
            [
                'employee_code' => 'EMP-003',
                'first_name' => 'Hari',
                'last_name' => 'Thapa',
                'email' => 'hari@company.com',
                'phone' => '9800000003',
                'department_code' => 'SALES',
                'designation_code' => 'SALES_MGR',
                'joining_date' => '2022-06-01',
            ],
        ];

        foreach ($employees as $emp) {
            $department = Department::where('tenant_id', $tenant->id)
                ->where('department_code', $emp['department_code'])
                ->first();

            $designation = Designation::where('tenant_id', $tenant->id)
                ->where('designation_code', $emp['designation_code'])
                ->first();

            Employee::firstOrCreate(
                ['tenant_id' => $tenant->id, 'employee_code' => $emp['employee_code']],
                [
                    'tenant_id' => $tenant->id,
                    'branch_id' => $headOffice->id,
                    'department_id' => $department->id,
                    'designation_id' => $designation->id,
                    'employee_code' => $emp['employee_code'],
                    'first_name' => $emp['first_name'],
                    'last_name' => $emp['last_name'],
                    'email' => $emp['email'],
                    'phone' => $emp['phone'],
                    'joining_date' => $emp['joining_date'],
                    'employment_type' => 'full_time',
                    'status' => 'active',
                ]
            );
        }

        $this->command->info('✅ Employees seeded successfully! Total: ' . count($employees));
    }
}