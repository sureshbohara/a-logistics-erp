<?php

namespace App\Http\Controllers\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\VehicleMaintenanceRequest;
use App\Models\Transport\VehicleMaintenance;
use App\Services\Transport\VehicleMaintenanceService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class VehicleMaintenanceController extends Controller
{
    public function __construct(protected VehicleMaintenanceService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Transport/Maintenance/Index', [
            'maintenances' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(VehicleMaintenanceRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Maintenance created.');
    }

    public function update(VehicleMaintenanceRequest $request, VehicleMaintenance $maintenance)
    {
        $this->service->update($maintenance, $request->validated());
        return back()->with('success', 'Maintenance updated.');
    }

    public function destroy(VehicleMaintenance $maintenance)
    {
        $this->service->delete($maintenance);
        return back()->with('success', 'Maintenance deleted.');
    }

    public function updateStatus(Request $request, VehicleMaintenance $maintenance)
    {
        $request->validate(['status' => 'required|in:scheduled,in_progress,completed,cancelled']);
        $this->service->updateStatus($maintenance, $request->status);
        return back()->with('success', 'Status updated.');
    }
}