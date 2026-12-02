<?php

namespace Database\Seeders;

use App\Models\Inventory\Warehouse;
use App\Models\Auth\Tenant;
use Illuminate\Database\Seeder;

class WarehouseSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();

        if (!$tenant) {
            $this->command->error('❌ Tenant not found. Please seed Tenant first.');
            return;
        }

        $warehouses = [
            [
                'name' => 'Main Store',
                'location' => 'Kathmandu Head Office',
                'is_active' => true,
            ],
            [
                'name' => 'Pokhara Branch Store',
                'location' => 'Pokhara Branch',
                'is_active' => true,
            ],
            [
                'name' => 'Bhairahawa Branch Store',
                'location' => 'Bhairahawa Branch',
                'is_active' => true,
            ],
            [
                'name' => 'Damaged / Return Store',
                'location' => 'Kathmandu Head Office',
                'is_active' => true,
            ],
        ];

        foreach ($warehouses as $warehouse) {
            Warehouse::updateOrCreate(
                [
                    'tenant_id' => $tenant->id,
                    'name' => $warehouse['name'],
                ],
                array_merge($warehouse, ['tenant_id' => $tenant->id])
            );
        }

        $this->command->info('✅ Warehouses seeded successfully! Total: ' . count($warehouses));
    }
}