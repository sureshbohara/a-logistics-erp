<?php

namespace App\Http\Controllers\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\DriverRequest;
use App\Models\Transport\Driver;
use App\Services\Transport\DriverService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class DriverController extends Controller
{
    public function __construct(protected DriverService $service) {}

    public function index(Request $request){
        return inertia('Transport/Drivers/Index', [
            'drivers' => $this->service->getAll($request->all()),
            'filters' => $request->only('search', 'status'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return inertia('Transport/Drivers/Form', [
            'driver' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(DriverRequest $request){
        $data = $request->validated();
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();
        
        $this->service->create($data);
        return redirect()->route('transport.drivers.index')->with('success', 'Driver created successfully.');
    }

    public function show(Driver $driver){
        return inertia('Transport/Drivers/Show', [
            'driver' => $driver->load(['employee', 'trips', 'assignments']),
        ]);
    }

    public function edit(Driver $driver){
        return inertia('Transport/Drivers/Form', [
            'driver' => $driver,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(DriverRequest $request, Driver $driver){
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        
        $this->service->update($driver, $data);
        return redirect()->route('transport.drivers.index')->with('success', 'Driver updated successfully.');
    }

    public function destroy(Driver $driver){
        $this->service->delete($driver);
        return back()->with('success', 'Driver deleted successfully.');
    }

    public function updateStatus(Request $request, Driver $driver){
        $request->validate(['status' => 'required|in:active,inactive,suspended,terminated']);
        $this->service->update($driver, [
            'status' => $request->status,
            'updated_by' => Auth::id(),
        ]);
        return back()->with('success', 'Status updated successfully.');
    }
}