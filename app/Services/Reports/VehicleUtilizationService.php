<?php

namespace App\Services\Reports;

use App\Models\Transport\Vehicle;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Carbon;

class VehicleUtilizationService
{
    public function getReport(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        $dateFrom = $filters['date_from'] ?? Carbon::now()->startOfMonth()->toDateString();
        $dateTo = $filters['date_to'] ?? Carbon::now()->toDateString();

        $vehicles = Vehicle::where('tenant_id', $tenantId)
            ->where('status', 'active')
            ->with(['branch:id,branch_name'])
            ->get();

        $vehicleData = $vehicles->map(function ($vehicle) use ($dateFrom, $dateTo) {
            $trips = DB::table('trips')
                ->where('vehicle_id', $vehicle->id)
                ->whereBetween('start_date', [$dateFrom, $dateTo])
                ->get();

            $totalTrips = $trips->count();
            $totalDistance = $trips->sum('distance_km') ?? 0;

            $fuelCost = DB::table('fuel_records')
                ->where('vehicle_id', $vehicle->id)
                ->whereBetween('fuel_date', [$dateFrom, $dateTo])
                ->sum('total_amount') ?? 0;

            $fuelLiters = DB::table('fuel_records')
                ->where('vehicle_id', $vehicle->id)
                ->whereBetween('fuel_date', [$dateFrom, $dateTo])
                ->sum('quantity_liters') ?? 0;

            $maintenanceCost = DB::table('vehicle_maintenances')
                ->where('vehicle_id', $vehicle->id)
                ->whereBetween('maintenance_date', [$dateFrom, $dateTo])
                ->sum('total_cost') ?? 0;

            $transportExpenses = DB::table('transportation_expenses')
                ->whereHas('trip', function ($q) use ($vehicle) {
                    $q->where('vehicle_id', $vehicle->id);
                })
                ->whereBetween('expense_date', [$dateFrom, $dateTo])
                ->sum('base_amount') ?? 0;

            $totalCost = $fuelCost + $maintenanceCost + $transportExpenses;
            $avgFuelEfficiency = $fuelLiters > 0 ? round($totalDistance / $fuelLiters, 2) : 0;

            return [
                'id' => $vehicle->id,
                'vehicle_number' => $vehicle->vehicle_number,
                'vehicle_type' => $vehicle->vehicle_type,
                'branch' => $vehicle->branch?->branch_name ?? 'N/A',
                'total_trips' => $totalTrips,
                'total_distance_km' => round($totalDistance, 2),
                'fuel_liters' => round($fuelLiters, 2),
                'fuel_cost' => round($fuelCost, 2),
                'maintenance_cost' => round($maintenanceCost, 2),
                'other_expenses' => round($transportExpenses, 2),
                'total_cost' => round($totalCost, 2),
                'avg_fuel_efficiency' => $avgFuelEfficiency,
            ];
        });

        return [
            'summary' => [
                'total_vehicles' => $vehicleData->count(),
                'total_trips' => $vehicleData->sum('total_trips'),
                'total_distance' => round($vehicleData->sum('total_distance_km'), 2),
                'total_fuel_cost' => round($vehicleData->sum('fuel_cost'), 2),
                'total_maintenance_cost' => round($vehicleData->sum('maintenance_cost'), 2),
                'total_operating_cost' => round($vehicleData->sum('total_cost'), 2),
            ],
            'vehicles' => $vehicleData,
        ];
    }
}