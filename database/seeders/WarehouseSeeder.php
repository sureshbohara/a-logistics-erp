<?php

namespace Database\Seeders;

use App\Models\Inventory\Warehouse;
use App\Models\Auth\Tenant;
use App\Models\Auth\User;
use Illuminate\Database\Seeder;

class WarehouseSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();

        if (! $tenant) {
            $this->command->error(
                'Tenant not found. Please run TenantSeeder first.'
            );

            return;
        }

        $defaultManager = User::where('tenant_id', $tenant->id)
            ->where('is_active', true)
            ->first();

        $warehouses = [
            [
                'warehouse_code' => 'WH-001',
                'name' => 'Main Store',
                'location' => 'Kathmandu Head Office',
                'branch_id' => null,
                'manager_id' => $defaultManager?->id,
            ],
            [
                'warehouse_code' => 'WH-002',
                'name' => 'Pokhara Branch Store',
                'location' => 'Pokhara Branch',
                'branch_id' => null,
                'manager_id' => null,
            ],
            [
                'warehouse_code' => 'WH-003',
                'name' => 'Bhairahawa Branch Store',
                'location' => 'Bhairahawa Branch',
                'branch_id' => null,
                'manager_id' => null,
            ],
            [
                'warehouse_code' => 'WH-004',
                'name' => 'Damaged / Return Store',
                'location' => 'Kathmandu Head Office',
                'branch_id' => null,
                'manager_id' => null,
            ],
            [
                'warehouse_code' => 'WH-005',
                'name' => 'Transit Warehouse',
                'location' => 'Border Area',
                'branch_id' => null,
                'manager_id' => null,
            ],
        ];

        $created = 0;
        $updated = 0;

        foreach ($warehouses as $warehouse) {
            $record = Warehouse::withTrashed()
                ->where('tenant_id', $tenant->id)
                ->where('warehouse_code', $warehouse['warehouse_code'])
                ->first();

            if ($record) {
                $record->fill([
                    'name' => $warehouse['name'],
                    'location' => $warehouse['location'],
                    'branch_id' => $warehouse['branch_id'],
                    'manager_id' => $warehouse['manager_id'],
                    'is_active' => true,
                    'updated_by' => null,
                ]);

                if ($record->trashed()) {
                    $record->restore();
                }

                $record->save();
                $updated++;
            } else {
                Warehouse::create([
                    'tenant_id' => $tenant->id,
                    'warehouse_code' => $warehouse['warehouse_code'],
                    'name' => $warehouse['name'],
                    'location' => $warehouse['location'],
                    'branch_id' => $warehouse['branch_id'],
                    'manager_id' => $warehouse['manager_id'],
                    'is_active' => true,
                    'created_by' => null,
                    'updated_by' => null,
                ]);

                $created++;
            }
        }

        $this->command->info('Warehouses seeded successfully!');
        $this->command->info("Created: {$created}");
        $this->command->info("Updated: {$updated}");
        $this->command->info('Total: ' . count($warehouses));
    }
}