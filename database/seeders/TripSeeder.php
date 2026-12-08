<?php

namespace Database\Seeders;

use App\Models\Transport\Trip;
use App\Models\Auth\Tenant;
use App\Models\Organization\Branch;
use App\Models\Transport\{Vehicle, Driver};
use App\Models\Shipment\Shipment;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Carbon\Carbon;

class TripSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        $branch = Branch::first();
        $vehicle = Vehicle::first();
        $driver = Driver::first();
        $shipment = Shipment::first();

        if (!$tenant || !$vehicle || !$driver) {
            $this->command->warn('⚠️ Run VehicleSeeder and DriverSeeder first.');
            return;
        }

        $trips = [
            [
                'number' => 'TRIP-2024-001',
                'origin' => 'Birgunj',
                'destination' => 'Kathmandu',
                'start' => Carbon::now()->subDays(2),
                'end' => Carbon::now()->subDays(1),
                'status' => 'completed',
                'distance' => 135.5,
            ],
            [
                'number' => 'TRIP-2024-002',
                'origin' => 'Kathmandu',
                'destination' => 'Pokhara',
                'start' => Carbon::now(),
                'end' => Carbon::now()->addHours(6),
                'status' => 'in_progress',
                'distance' => 200.0,
            ]
        ];

        foreach ($trips as $t) {
            Trip::create([
                'id' => Str::uuid(),
                'tenant_id' => $tenant->id,
                'branch_id' => $branch->id,
                'trip_number' => $t['number'],
                'shipment_id' => $shipment?->id,
                'vehicle_id' => $vehicle->id,
                'driver_id' => $driver->id,
                'origin' => $t['origin'],
                'destination' => $t['destination'],
                'route_details' => 'Via Hetauda-Narayanghat highway',
                'start_date' => $t['start'],
                'expected_end_date' => $t['end'],
                'actual_end_date' => $t['status'] === 'completed' ? $t['end'] : null,
                'starting_odometer' => 15000.0,
                'ending_odometer' => $t['status'] === 'completed' ? (15000.0 + $t['distance']) : null,
                'distance_km' => $t['distance'],
                'cargo_weight' => 4500.50,
                'cargo_packages' => 150,
                'trip_type' => 'single',
                'status' => $t['status'],
            ]);
        }
        $this->command->info('✅ Trips seeded!');
    }
}