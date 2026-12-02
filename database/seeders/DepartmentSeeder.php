<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Organization\Branch;
use App\Models\Organization\Department;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        $headOffice = Branch::where('is_head_office', true)->first();

        if (!$tenant || !$headOffice) {
            $this->command->error('❌ Run TenantSeeder & BranchSeeder first!');
            return;
        }

        $departments = [
            ['ADMIN', 'Administration', 'General administration & management'],
            ['LOGISTICS', 'Logistics', 'Freight, warehousing & operations'],
            ['CUSTOMS', 'Customs', 'Customs clearance & documentation'],
            ['TRANSPORT', 'Transportation', 'Fleet, trips & carrying'],
            ['D2D', 'Door-to-Door', 'Pickup & delivery operations'],
            ['SALES', 'Sales & Marketing', 'Customer acquisition & retention'],
            ['FINANCE', 'Finance & Accounting', 'Invoicing, payments & reporting'],
            ['HR', 'Human Resources', 'Recruitment, payroll & attendance'],
            ['IT', 'Information Technology', 'Systems, development & support'],
            ['PROCUREMENT', 'Procurement', 'Purchasing & vendor management'],
        ];

        foreach ($departments as [$code, $name, $desc]) {
  
            Department::firstOrCreate(
                ['tenant_id' => $tenant->id, 'department_code' => $code],
                [
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'branch_id' => $headOffice->id,
                    'department_name' => $name,
                    'description' => $desc,
                    'is_active' => true,
                ]
            );
        }

        $this->command->info('✅ Departments seeded! Total: ' . count($departments));
    }
}