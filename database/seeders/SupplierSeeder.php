<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\CRM\Supplier;
use App\Models\CRM\SupplierContact;
use App\Models\CRM\SupplierService;
use App\Models\Master\Country;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SupplierSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        $nepal = Country::where('country_code', 'NP')->first();

        if (!$tenant || !$nepal) {
            $this->command->error('❌ Run Tenant & Country seeders first!');
            return;
        }

        $suppliers = [
            [
                'code' => 'SUP-001', 'type' => 'airline',
                'company' => 'Nepal Airlines Corporation', 'person' => 'Cargo Manager',
                'email' => 'cargo@naya.com.np', 'phone' => '9800000010', 'pan' => '444555666',
                'services' => [['air_freight', 'Domestic & International Air Cargo']],
                'contacts' => [['Cargo Manager', '9800000010', 'cargo@naya.com.np', true]],
            ],
            [
                'code' => 'SUP-002', 'type' => 'service',
                'company' => 'Customs Agent Nepal', 'person' => 'Agent',
                'email' => 'info@customsagent.com', 'phone' => '9800000011', 'pan' => '777888999',
                'services' => [['customs_clearance', 'Import/Export Customs Handling']],
                'contacts' => [['Agent', '9800000011', 'info@customsagent.com', true]],
            ],
            [
                'code' => 'SUP-003', 'type' => 'transport',
                'company' => 'Himalayan Transport', 'person' => 'Owner',
                'email' => 'info@himalayantransport.com', 'phone' => '9800000012', 'pan' => '121314151',
                'services' => [['land_transport', 'Truck & Container Transport']],
                'contacts' => [['Owner', '9800000012', 'info@himalayantransport.com', true]],
            ],
            [
                'code' => 'SUP-004', 'type' => 'shipping',
                'company' => 'Maersk Nepal', 'person' => 'Sales Rep',
                'email' => 'nepal@maersk.com', 'phone' => '9800000013', 'pan' => '161718191',
                'services' => [['sea_freight', 'Ocean Freight & Container Handling']],
                'contacts' => [['Sales Rep', '9800000013', 'nepal@maersk.com', true]],
            ],
        ];

        foreach ($suppliers as $s) {
            DB::transaction(function () use ($tenant, $nepal, $s) {
                $supplier = Supplier::firstOrCreate(
                    ['tenant_id' => $tenant->id, 'supplier_code' => $s['code']],
                    [
                        'id' => Str::uuid(),
                        'tenant_id' => $tenant->id,
                        'supplier_type' => $s['type'],
                        'company_name' => $s['company'],
                        'contact_person' => $s['person'],
                        'email' => $s['email'],
                        'phone' => $s['phone'],
                        'pan_number' => $s['pan'],
                        'country_id' => $nepal->id,
                        'status' => 'active',
                    ]
                );

                foreach ($s['services'] as [$type, $desc]) {
                    SupplierService::firstOrCreate(
                        ['supplier_id' => $supplier->id, 'service_type' => $type],
                        [
                            'id' => Str::uuid(),
                            'tenant_id' => $tenant->id,
                            'supplier_id' => $supplier->id,
                            'description' => $desc,
                            'is_active' => true,
                        ]
                    );
                }

                foreach ($s['contacts'] as [$name, $phone, $email, $primary]) {
                    SupplierContact::firstOrCreate(
                        ['supplier_id' => $supplier->id, 'contact_name' => $name],
                        [
                            'id' => Str::uuid(),
                            'tenant_id' => $tenant->id,
                            'supplier_id' => $supplier->id,
                            'phone' => $phone,
                            'email' => $email,
                            'is_primary' => $primary,
                        ]
                    );
                }
            });
        }

        $this->command->info('✅ Suppliers seeded! Total: ' . count($suppliers));
    }
}