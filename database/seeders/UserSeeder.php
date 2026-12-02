<?php

namespace Database\Seeders;

use App\Models\Auth\Role;
use App\Models\Auth\Tenant;
use App\Models\Auth\User;
use App\Models\Auth\UserRole; 
use App\Models\Organization\Branch;
use App\Models\Organization\Employee;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        $headOffice = Branch::where('is_head_office', true)->first();

        if (!$tenant || !$headOffice) {
            $this->command->error('❌ Run TenantSeeder & BranchSeeder first!');
            return;
        }

        $users = [
            [
                'username' => 'superadmin',
                'email' => 'superadmin@saas.com',
                'password' => 'password123',
                'role_code' => 'super_admin',
                'branch_id' => $headOffice->id,
                'employee_code' => null,
            ],
            [
                'username' => 'admin',
                'email' => 'admin@company.com',
                'password' => 'password123',
                'role_code' => 'admin',
                'branch_id' => $headOffice->id,
                'employee_code' => 'EMP-001',
            ],
            [
                'username' => 'manager',
                'email' => 'manager@company.com',
                'password' => 'password123',
                'role_code' => 'manager',
                'branch_id' => $headOffice->id,
                'employee_code' => 'EMP-004',
            ],
            [
                'username' => 'accountant',
                'email' => 'accountant@company.com',
                'password' => 'password123',
                'role_code' => 'accountant',
                'branch_id' => $headOffice->id,
                'employee_code' => 'EMP-002',
            ],
        ];

        foreach ($users as $u) {
            $role = Role::where('tenant_id', $tenant->id)->where('role_code', $u['role_code'])->first();
            $employee = $u['employee_code']
                ? Employee::where('tenant_id', $tenant->id)->where('employee_code', $u['employee_code'])->first()
                : null;

            $user = User::firstOrCreate(
                ['email' => $u['email']],
                [
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'employee_id' => $employee?->id,
                    'username' => $u['username'],
                    'email' => $u['email'],
                    'password' => Hash::make($u['password']),
                    'is_email_verified' => true,
                    'is_active' => true,
                    'password_changed_at' => now(),
                ]
            );

            if ($role) {
                UserRole::firstOrCreate(
                    [
                        'user_id' => $user->id,
                        'role_id' => $role->id,
                    ],
                    [
                        'branch_id' => $u['branch_id'],
                        'assigned_at' => now(),
                    ]
                );
            }
        }

        $this->command->info('✅ Users seeded! Default password: password123');
    }
}