<?php

namespace App\Services\Reports;

use App\Models\Transport\{Trip, CarryingOperation};
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Carbon;

class TransportPlService
{
    public function getReport(array $filters = []): array
    {
        $tenantId = Auth::user()->tenant_id;
        $dateFrom = $filters['date_from'] ?? Carbon::now()->startOfMonth()->toDateString();
        $dateTo = $filters['date_to'] ?? Carbon::now()->toDateString();

        // 1. Trips P&L
        $trips = Trip::where('tenant_id', $tenantId)
            ->whereBetween('start_date', [$dateFrom, $dateTo])
            ->with(['vehicle:id,vehicle_number', 'driver:id,driver_name'])
            ->get()
            ->map(function ($trip) {
                $fuelCost = DB::table('fuel_records')->where('trip_id', $trip->id)->sum('total_amount');
                $maintCost = DB::table('vehicle_maintenances')->where('vehicle_id', $trip->vehicle_id)
                    ->whereBetween('maintenance_date', [now()->startOfMonth(), now()])->sum('total_cost'); 
                $expenseCost = DB::table('transportation_expenses')->where('trip_id', $trip->id)->sum('base_amount');
                
                $totalCost = $fuelCost + $maintCost + $expenseCost;

                $revenue = 0; 

                return [
                    'type' => 'Trip',
                    'reference' => $trip->trip_number,
                    'vehicle' => $trip->vehicle?->vehicle_number,
                    'driver' => $trip->driver?->driver_name,
                    'date' => $trip->start_date,
                    'revenue' => round($revenue, 2),
                    'fuel_cost' => round($fuelCost, 2),
                    'maint_cost' => round($maintCost, 2),
                    'expense_cost' => round($expenseCost, 2),
                    'total_cost' => round($totalCost, 2),
                    'profit' => round($revenue - $totalCost, 2),
                ];
            });


        $carryings = CarryingOperation::where('tenant_id', $tenantId)
            ->whereBetween('start_date', [$dateFrom, $dateTo])
            ->get()
            ->map(function ($op) {
                $cost = DB::table('carrying_expenses')->where('carrying_operation_id', $op->id)->sum('base_amount');
                return [
                    'type' => 'Carrying',
                    'reference' => $op->carrying_number,
                    'vehicle' => 'N/A',
                    'driver' => 'Team',
                    'date' => $op->start_date,
                    'revenue' => 0,
                    'fuel_cost' => 0,
                    'maint_cost' => 0,
                    'expense_cost' => round($cost, 2),
                    'total_cost' => round($cost, 2),
                    'profit' => round(-$cost, 2),
                ];
            });

        $allOperations = $trips->concat($carryings)->sortByDesc('date')->values();

        $totalRevenue = $allOperations->sum('revenue');
        $totalCost = $allOperations->sum('total_cost');

        return [
            'summary' => [
                'total_operations' => $allOperations->count(),
                'total_revenue' => round($totalRevenue, 2),
                'total_cost' => round($totalCost, 2),
                'net_profit' => round($totalRevenue - $totalCost, 2),
            ],
            'operations' => $allOperations,
        ];
    }
}