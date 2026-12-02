<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\CRM\Customer;
use App\Models\CRM\CustomerAddress;
use App\Models\CRM\CustomerContact;
use App\Models\Master\Country;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CustomerSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        $nepal = Country::where('country_code', 'NP')->first();

        if (!$tenant || !$nepal) {
            $this->command->error('❌ Run Tenant & Country seeders first!');
            return;
        }

        $customers = [
            [
                'code' => 'CUST-001', 'type' => 'corporate',
                'company' => 'ABC Trading Pvt Ltd', 'person' => 'Ram Bahadur',
                'email' => 'info@abctrading.com', 'phone' => '9800000001', 'pan' => '111222333',
                'contacts' => [
                    ['Ram Bahadur', '9800000001', 'ram@abc.com', true],
                    ['Sita Devi', '9800000002', 'sita@abc.com', false],
                ],
                'addresses' => [
                    ['billing', 'Thamel, New Road', 'Kathmandu', 'Bagmati', true],
                    ['shipping', 'Bhaisepati', 'Lalitpur', 'Bagmati', false],
                ],
            ],
            [
                'code' => 'CUST-002', 'type' => 'individual',
                'company' => null, 'person' => 'Hari Prasad Shrestha',
                'email' => 'hari@email.com', 'phone' => '9800000003', 'pan' => null,
                'contacts' => [['Hari Prasad', '9800000003', 'hari@email.com', true]],
                'addresses' => [['billing', 'Lakeside', 'Pokhara', 'Gandaki', true]],
            ],
            [
                'code' => 'CUST-003', 'type' => 'corporate',
                'company' => 'Himalayan Importers', 'person' => 'Bikash Karki',
                'email' => 'info@himalayanimport.com', 'phone' => '9800000010', 'pan' => '555666777',
                'contacts' => [['Bikash Karki', '9800000010', 'bikash@himalayan.com', true]],
                'addresses' => [['billing', 'Putalisadak', 'Kathmandu', 'Bagmati', true]],
            ],
        ];

        foreach ($customers as $c) {
            DB::transaction(function () use ($tenant, $nepal, $c) {
                $customer = Customer::updateOrCreate(
                    ['tenant_id' => $tenant->id, 'customer_code' => $c['code']],
                    [
                        'id' => Str::uuid(),
                        'tenant_id' => $tenant->id,
                        'customer_type' => $c['type'],
                        'company_name' => $c['company'],
                        'contact_person' => $c['person'],
                        'email' => $c['email'],
                        'phone' => $c['phone'],
                        'pan_number' => $c['pan'],
                        'country_id' => $nepal->id,
                        'credit_limit' => $c['type'] === 'corporate' ? 500000 : 50000,
                        'status' => 'active',
                    ]
                );

                foreach ($c['contacts'] as [$name, $phone, $email, $primary]) {
                    CustomerContact::updateOrCreate(
                        ['customer_id' => $customer->id, 'contact_name' => $name],
                        [
                            'id' => Str::uuid(),
                            'tenant_id' => $tenant->id,
                            'customer_id' => $customer->id,
                            'phone' => $phone,
                            'email' => $email,
                            'is_primary' => $primary,
                            'is_active' => true,
                        ]
                    );
                }

                foreach ($c['addresses'] as [$type, $line1, $city, $province, $default]) {
                    CustomerAddress::updateOrCreate(
                        ['customer_id' => $customer->id, 'address_type' => $type],
                        [
                            'id' => Str::uuid(),
                            'tenant_id' => $tenant->id,
                            'customer_id' => $customer->id,
                            'address_line1' => $line1,
                            'city' => $city,
                            'province' => $province,
                            'country_id' => $nepal->id,
                            'is_default' => $default,
                        ]
                    );
                }
            });
        }

        $this->command->info('✅ Customers seeded! Total: ' . count($customers));
    }
}