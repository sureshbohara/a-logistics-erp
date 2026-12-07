<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\HR\LeaveType;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class LeaveTypeSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::where('code', 'ORG-001')->first();
        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $leaveTypes = [
            [
                'leave_code'              => 'CL',
                'leave_name'              => 'Casual Leave',
                'annual_quota'            => 10,
                'is_paid'                 => true,
                'requires_approval'       => true,
                'is_carry_forward'        => false,
                'max_carry_forward_days'  => 0,
                'description'             => 'Short-notice personal leave',
            ],
            [
                'leave_code'              => 'SL',
                'leave_name'              => 'Sick Leave',
                'annual_quota'            => 12,
                'is_paid'                 => true,
                'requires_approval'       => true,
                'is_carry_forward'        => false,
                'max_carry_forward_days'  => 0,
                'description'             => 'Medical / health-related leave',
            ],
            [
                'leave_code'              => 'AL',
                'leave_name'              => 'Annual Leave',
                'annual_quota'            => 15,
                'is_paid'                 => true,
                'requires_approval'       => true,
                'is_carry_forward'        => true,
                'max_carry_forward_days'  => 5,
                'description'             => 'Paid annual vacation leave',
            ],
            [
                'leave_code'              => 'ML',
                'leave_name'              => 'Maternity Leave',
                'annual_quota'            => 98,
                'is_paid'                 => true,
                'requires_approval'       => true,
                'is_carry_forward'        => false,
                'max_carry_forward_days'  => 0,
                'description'             => 'Maternity leave (98 days)',
            ],
            [
                'leave_code'              => 'PL',
                'leave_name'              => 'Paternity Leave',
                'annual_quota'            => 15,
                'is_paid'                 => true,
                'requires_approval'       => true,
                'is_carry_forward'        => false,
                'max_carry_forward_days'  => 0,
                'description'             => 'Paternity leave for new fathers',
            ],
            [
                'leave_code'              => 'BL',
                'leave_name'              => 'Bereavement Leave',
                'annual_quota'            => 5,
                'is_paid'                 => true,
                'requires_approval'       => false,
                'is_carry_forward'        => false,
                'max_carry_forward_days'  => 0,
                'description'             => 'Leave for family bereavement',
            ],
            [
                'leave_code'              => 'LOP',
                'leave_name'              => 'Loss of Pay',
                'annual_quota'            => 0,
                'is_paid'                 => false,
                'requires_approval'       => true,
                'is_carry_forward'        => false,
                'max_carry_forward_days'  => 0,
                'description'             => 'Unpaid leave',
            ],
        ];

        $created = 0;
        $skipped = 0;

        foreach ($leaveTypes as $type) {
            $record = LeaveType::firstOrCreate(
                [
                    'tenant_id'  => $tenant->id,
                    'leave_code' => $type['leave_code'],
                ],
                array_merge($type, [
                    'id'        => (string) Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'is_active' => true,
                ])
            );

            $record->wasRecentlyCreated ? $created++ : $skipped++;
        }

        $this->command->info("✅ Leave Types seeded. Created: {$created} | Skipped: {$skipped}");
    }
}