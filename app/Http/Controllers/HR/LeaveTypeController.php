<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\LeaveTypeRequest;
use App\Models\HR\LeaveType;
use App\Services\HR\LeaveTypeService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LeaveTypeController extends Controller
{
    public function __construct(protected LeaveTypeService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('HR/LeaveTypes/Index', [
            'leaveTypes' => $this->service->getAll($request->all()),
        ]);
    }

    public function store(LeaveTypeRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Leave type created.');
    }

    public function update(LeaveTypeRequest $request, LeaveType $leaveType)
    {
        $this->service->update($leaveType, $request->validated());
        return back()->with('success', 'Leave type updated.');
    }

    public function destroy(LeaveType $leaveType)
    {
        $this->service->delete($leaveType);
        return back()->with('success', 'Leave type deleted.');
    }

    public function updateStatus(Request $request, LeaveType $leaveType)
    {
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($leaveType, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated.');
    }
}