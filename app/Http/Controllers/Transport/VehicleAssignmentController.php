<?php

namespace App\Http\Controllers\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\VehicleAssignmentRequest;
use App\Models\Transport\VehicleAssignment;
use App\Services\Transport\VehicleAssignmentService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class VehicleAssignmentController extends Controller
{
    public function __construct(protected VehicleAssignmentService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Transport/VehicleAssignments/Index', [
            'assignments' => $this->service->getAll($request->all()),
            'filters'     => $request->only('search', 'status', 'vehicle_id'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(VehicleAssignmentRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Assignment created successfully.');
    }

    public function update(VehicleAssignmentRequest $request, VehicleAssignment $assignment)
    {
        $this->service->update($assignment, $request->validated());
        return back()->with('success', 'Assignment updated successfully.');
    }

    public function destroy(VehicleAssignment $assignment)
    {
        $this->service->delete($assignment);
        return back()->with('success', 'Assignment deleted successfully.');
    }

    public function release(VehicleAssignment $assignment)
    {
        $this->service->release($assignment);
        return back()->with('success', 'Vehicle assignment released successfully.');
    }
}