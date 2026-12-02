<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Organization\Department;
use App\Models\Organization\Designation;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DesignationSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();

        if (!$tenant) {
            $this->command->error('❌ Tenant not found.');
            return;
        }

        $designations = [
            ['designation_code' => 'CEO', 'designation_name' => 'CEO', 'department_code' => 'ADMIN'],
            ['designation_code' => 'GM', 'designation_name' => 'General Manager', 'department_code' => 'ADMIN'],
            ['designation_code' => 'OPS_MGR', 'designation_name' => 'Operations Manager', 'department_code' => 'LOGISTICS'],
            ['designation_code' => 'CUSTOMS_OFF', 'designation_name' => 'Customs Officer', 'department_code' => 'CUSTOMS'],
            ['designation_code' => 'DRIVER', 'designation_name' => 'Driver', 'department_code' => 'TRANSPORT'],
            ['designation_code' => 'SALES_MGR', 'designation_name' => 'Sales Manager', 'department_code' => 'SALES'],
            ['designation_code' => 'ACCOUNTANT', 'designation_name' => 'Accountant', 'department_code' => 'FINANCE'],
            ['designation_code' => 'HR_MGR', 'designation_name' => 'HR Manager', 'department_code' => 'HR'],
            ['designation_code' => 'DEV', 'designation_name' => 'Developer', 'department_code' => 'IT'],
        ];

        foreach ($designations as $desig) {
            $department = Department::where('tenant_id', $tenant->id)
                ->where('department_code', $desig['department_code'])
                ->first();

            Designation::firstOrCreate(
                ['tenant_id' => $tenant->id, 'designation_code' => $desig['designation_code']],
                [
                    'tenant_id' => $tenant->id,
                    'department_id' => $department->id,
                    'designation_name' => $desig['designation_name'],
                    'designation_code' => $desig['designation_code'],
                    'is_active' => true,
                ]
            );
        }

        $this->command->info('✅ Designations seeded successfully! Total: ' . count($designations));
    }
}