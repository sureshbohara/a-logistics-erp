<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\AccountingPeriodRequest;
use App\Models\Finance\AccountingPeriod;
use App\Services\Finance\AccountingPeriodService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AccountingPeriodController extends Controller
{
    public function __construct(protected AccountingPeriodService $service) {}

    public function index(Request $request){
        return Inertia::render('Finance/AccountingPeriods/Index', [
            'periods' => $this->service->getAll($request->all()),
        ]);
    }

    public function store(AccountingPeriodRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Period created successfully.');
    }

    public function update(AccountingPeriodRequest $request, AccountingPeriod $period){
        $this->service->update($period, $request->validated());
        return back()->with('success', 'Period updated successfully.');
    }

    public function destroy(AccountingPeriod $period){
        $this->service->delete($period);
        return back()->with('success', 'Period deleted successfully.');
    }

    public function close(AccountingPeriod $period){
        $this->service->close($period);
        return back()->with('success', 'Period closed successfully.');
    }
}