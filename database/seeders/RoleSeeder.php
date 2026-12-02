<?php

namespace Database\Seeders;

use App\Models\Auth\Permission;
use App\Models\Auth\Role;
use App\Models\Auth\Tenant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();

        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $roles = [
            'Super Admin' => ['code' => 'super_admin', 'is_system' => true, 'modules' => ['*']],
            'Admin' => ['code' => 'admin', 'is_system' => true, 'modules' => ['*']],
            'Manager' => [
                'code' => 'manager', 'is_system' => false,
                'modules' => ['dashboard', 'jobs', 'shipments', 'customs_cases', 'trips', 'invoices', 'customers', 'suppliers'],
            ],
            'Accountant' => [
                'code' => 'accountant', 'is_system' => false,
                'modules' => ['dashboard', 'invoices', 'bills', 'payments', 'journals', 'expenses', 'bank_accounts', 'chart_of_accounts'],
            ],
            'Employee' => [
                'code' => 'employee', 'is_system' => false,
                'modules' => ['dashboard', 'jobs', 'pickups', 'deliveries', 'attendance', 'leaves'],
            ],
        ];

        foreach ($roles as $name => $data) {
            $role = Role::firstOrCreate(
                ['tenant_id' => $tenant->id, 'role_code' => $data['code']],
                [
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'role_name' => $name,
                    'role_code' => $data['code'],
                    'is_system_role' => $data['is_system'], 
                    'is_active' => true,                  
                ]
            );

            $permissionIds = $data['modules'] === ['*']
                ? Permission::pluck('id')->toArray()
                : Permission::whereIn('module', $data['modules'])->pluck('id')->toArray();

            $role->permissions()->sync($permissionIds);
        }

        $this->command->info('✅ Roles seeded! Total: ' . count($roles));
    }
}