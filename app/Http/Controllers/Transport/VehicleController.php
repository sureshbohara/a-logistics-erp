<?php

namespace App\Http\Controllers\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\VehicleRequest;
use App\Models\Transport\Vehicle;
use App\Services\Transport\VehicleService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class VehicleController extends Controller
{
    public function __construct(protected VehicleService $service) {}

    public function index(Request $request){
        return inertia('Transport/Vehicles/Index', [
            'vehicles' => $this->service->getAll($request->all()),
            'filters'  => $request->only('search', 'status', 'vehicle_type'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return inertia('Transport/Vehicles/Form', [
            'vehicle' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(VehicleRequest $request){
        $data = $request->validated();
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();
        
        $this->service->create($data);
        return redirect()->route('transport.vehicles.index')->with('success', 'Vehicle created successfully.');
    }

    public function show(Vehicle $vehicle){
        return inertia('Transport/Vehicles/Show', [
            'vehicle' => $vehicle->load(['branch', 'trips', 'fuelRecords', 'maintenances']),
        ]);
    }

    public function edit(Vehicle $vehicle){
        return inertia('Transport/Vehicles/Form', [
            'vehicle' => $vehicle,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(VehicleRequest $request, Vehicle $vehicle){
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        
        $this->service->update($vehicle, $data);
        return redirect()->route('transport.vehicles.index')->with('success', 'Vehicle updated successfully.');
    }

    public function destroy(Vehicle $vehicle){
        $this->service->delete($vehicle);
        return back()->with('success', 'Vehicle deleted successfully.');
    }

    public function updateStatus(Request $request, Vehicle $vehicle){
        $request->validate(['status' => 'required|in:active,inactive,maintenance,retired']);
        $this->service->update($vehicle, [
            'status' => $request->status,
            'updated_by' => Auth::id(),
        ]);
        return back()->with('success', 'Status updated successfully.');
    }
}