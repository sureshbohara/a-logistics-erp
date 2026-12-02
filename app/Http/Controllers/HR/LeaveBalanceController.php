<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\LeaveBalanceRequest;
use App\Models\HR\LeaveBalance;
use App\Services\HR\LeaveBalanceService;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LeaveBalanceController extends Controller
{
    public function __construct(protected LeaveBalanceService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('HR/LeaveBalances/Index', [
            'balances' => $this->service->getAll($request->all()),
            'filters'  => $request->only(['employee_id', 'leave_type_id', 'year']),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(LeaveBalanceRequest $request){
        try {
            $this->service->createWithAvailable($request->validated());
            return back()->with('success', 'Leave balance created.');
        } catch (QueryException $e) {
            return back()->with('error', 'Balance for this employee + leave type + year already exists.');
        }
    }

    public function update(LeaveBalanceRequest $request, LeaveBalance $balance){
        try {
            $this->service->updateWithAvailable($balance, $request->validated());
            return back()->with('success', 'Balance updated.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function destroy(LeaveBalance $balance){
        $deleted = $this->service->delete($balance);
        return $deleted
            ? back()->with('success', 'Balance deleted.')
            : back()->with('error', 'Failed to delete balance.');
    }
}