<?php

namespace Database\Seeders;

use App\Models\Organization\Branch;
use App\Models\Auth\Tenant;
use Illuminate\Database\Seeder;

class BranchSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();

        if (!$tenant) {
            $this->command->error('❌ Tenant not found. Please seed Tenant first.');
            return;
        }

        $branches = [
            [
                'branch_code' => 'BR-KTM',
                'branch_name' => 'Kathmandu Head Office',
                'branch_type' => 'head_office',
                'email' => 'ktm@globallogistics.com',
                'phone' => '+977-1-4567890',
                'address' => 'New Road, Kathmandu',
                'city' => 'Kathmandu',
                'province' => 'Bagmati',
                'country' => 'Nepal',
                'is_head_office' => true,
                'status' => 'active',
            ],
            [
                'branch_code' => 'BR-PKR',
                'branch_name' => 'Pokhara Branch',
                'branch_type' => 'branch',
                'email' => 'pkr@globallogistics.com',
                'phone' => '+977-61-123456',
                'address' => 'Lakeside, Pokhara',
                'city' => 'Pokhara',
                'province' => 'Gandaki',
                'country' => 'Nepal',
                'is_head_office' => false,
                'status' => 'active',
            ],
            [
                'branch_code' => 'BR-BHW',
                'branch_name' => 'Bhairahawa Branch',
                'branch_type' => 'branch',
                'email' => 'bhw@globallogistics.com',
                'phone' => '+977-71-123456',
                'address' => 'Siddharthanagar, Bhairahawa',
                'city' => 'Bhairahawa',
                'province' => 'Lumbini',
                'country' => 'Nepal',
                'is_head_office' => false,
                'status' => 'active',
            ],
        ];

        foreach ($branches as $branch) {
            Branch::updateOrCreate(
                ['tenant_id' => $tenant->id, 'branch_code' => $branch['branch_code']],
                array_merge($branch, ['tenant_id' => $tenant->id])
            );
        }

        $this->command->info('✅ Branches seeded successfully! Total: ' . count($branches));
    }
}