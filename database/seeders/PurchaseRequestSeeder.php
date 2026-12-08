<?php

namespace Database\Seeders;

use App\Models\Procurement\{PurchaseRequest, PurchaseRequestItem};
use App\Models\Auth\{Tenant, User};
use App\Models\Organization\{Branch, Department, Currency};
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Carbon\Carbon;

class PurchaseRequestSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        $branch = Branch::first();
        $department = Department::first();
        $user = User::first();
        $currency = Currency::where('code', 'NPR')->first();

        if (!$tenant || !$branch || !$department || !$user || !$currency) {
            $this->command->warn('⚠️ Run Tenant, Branch, Department, User, and Currency seeders first.');
            return;
        }

        $requests = [
            [
                'number' => 'PR-2024-001',
                'purpose' => 'Office supplies and IT equipment for new branch',
                'priority' => 'high',
                'items' => [
                    ['Laptop Dell Latitude 5520', 'pcs', 5, 120000],
                    ['A4 Printer Paper (Ream)', 'box', 20, 650],
                    ['Ergonomic Office Chair', 'pcs', 10, 15000],
                ]
            ],
            [
                'number' => 'PR-2024-002',
                'purpose' => 'Vehicle maintenance spare parts for Fleet',
                'priority' => 'urgent',
                'items' => [
                    ['Truck Engine Oil (20W-50)', 'liters', 50, 450],
                    ['Heavy Duty Tire (11R22.5)', 'pcs', 4, 35000],
                    ['Brake Pads Set', 'set', 2, 8500],
                ]
            ]
        ];

        foreach ($requests as $req) {
            $pr = PurchaseRequest::create([
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'branch_id' => $branch->id,
                'request_number' => $req['number'],
                'department_id' => $department->id,
                'requested_by' => $user->id,
                'request_date' => Carbon::now()->subDays(rand(1, 10)),
                'required_date' => Carbon::now()->addDays(rand(5, 15)),
                'priority' => $req['priority'],
                'purpose' => $req['purpose'],
                'currency_id' => $currency->id,
                'status' => 'approved',
                'approved_by' => $user->id,
                'approved_at' => Carbon::now()->subDays(rand(1, 5)),
            ]);

            $totalEst = 0;
            foreach ($req['items'] as $item) {
                $total = $item[2] * $item[3];
                $totalEst += $total;
                PurchaseRequestItem::create([
                    'id' => Str::uuid(),
                    'tenant_id' => $tenant->id,
                    'request_id' => $pr->id,
                    'item_name' => $item[0],
                    'quantity' => $item[2],
                    'unit' => $item[1],
                    'estimated_unit_price' => $item[3],
                    'estimated_total' => $total,
                ]);
            }
            $pr->update(['estimated_amount' => $totalEst]);
        }

        $this->command->info('✅ Purchase Requests seeded!');
    }
}