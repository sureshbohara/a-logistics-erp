<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\LeaveRequestRequest;
use App\Http\Requests\HR\LeaveActionRequest;
use App\Models\HR\{LeaveRequest, WorkingHour, Holiday};
use App\Services\HR\LeaveRequestService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LeaveRequestController extends Controller
{
    public function __construct(protected LeaveRequestService $service) {}

    public function index(Request $request){
        $tenantId = $request->user()->tenant_id;

        return Inertia::render('HR/LeaveRequests/Index', [
            'leaveRequests' => $this->service->getAll($request->all()),
            'filters'       => $request->only('status', 'employee_id', 'leave_type_id'),
            'workingHours'  => WorkingHour::where('tenant_id', $tenantId)
                ->get(['day_of_week', 'is_working_day', 'is_half_day']),
            'holidays'      => Holiday::where('tenant_id', $tenantId)
                ->where('holiday_date', '>=', now()->startOfYear())
                ->get(['holiday_date']),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(LeaveRequestRequest $request)
    {
        try {
            $this->service->createWithBalance($request->validated());  
            return back()->with('success', 'Leave request submitted.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function update(LeaveRequestRequest $request, LeaveRequest $leave_request)   
    {
        try {
            $this->service->updateWithBalance($leave_request, $request->validated());
            return back()->with('success', 'Leave request updated.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function destroy(LeaveRequest $leave_request) 
    {
        $deleted = $this->service->delete($leave_request);
        return $deleted
            ? back()->with('success', 'Leave request deleted.')
            : back()->with('error', 'Failed to delete leave request.');
    }

    public function approve(LeaveActionRequest $request, LeaveRequest $leaveRequest){
        try {
            $this->service->approve($leaveRequest, $request->input('remarks'));
            return back()->with('success', 'Leave approved successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function reject(LeaveActionRequest $request, LeaveRequest $leaveRequest){
        try {
            $this->service->reject($leaveRequest, $request->input('remarks'));
            return back()->with('success', 'Leave rejected successfully.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}