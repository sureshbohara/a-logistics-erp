<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\AttendanceRequest;
use App\Models\HR\{Attendance, WorkingHour};
use App\Services\HR\AttendanceService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AttendanceController extends Controller
{
    public function __construct(protected AttendanceService $service) {}

     public function index(Request $request){
        $tenantId = $request->user()->tenant_id;
        return Inertia::render('HR/Attendances/Index', [
            'attendances' => $this->service->getAll($request->all()),
            'todayShift'  => WorkingHour::getTodayHours($tenantId),  
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(AttendanceRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Attendance recorded.');
    }

    public function update(AttendanceRequest $request, Attendance $attendance)
    {
        $this->service->update($attendance, $request->validated());
        return back()->with('success', 'Attendance updated.');
    }

    public function destroy(Attendance $attendance)
    {
        $this->service->delete($attendance);
        return back()->with('success', 'Attendance deleted.');
    }

    public function checkIn(Request $request)
    {
        $request->validate(['employee_id' => 'required|uuid|exists:employees,id']);
        $this->service->checkIn($request->employee_id);
        return back()->with('success', 'Checked in.');
    }

    public function checkOut(Request $request)
    {
        $request->validate(['employee_id' => 'required|uuid|exists:employees,id']);
        $this->service->checkOut($request->employee_id);
        return back()->with('success', 'Checked out.');
    }
}