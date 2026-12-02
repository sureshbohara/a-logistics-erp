<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\EmployeeBankDetailRequest;
use App\Models\HR\EmployeeBankDetail;
use App\Services\HR\EmployeeBankDetailService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EmployeeBankDetailController extends Controller
{
    public function __construct(protected EmployeeBankDetailService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('HR/EmployeeBankDetails/Index', [
            'details' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(EmployeeBankDetailRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Bank detail added.');
    }

    public function update(EmployeeBankDetailRequest $request, EmployeeBankDetail $detail)
    {
        $this->service->update($detail, $request->validated());
        return back()->with('success', 'Bank detail updated.');
    }

    public function destroy(EmployeeBankDetail $detail)
    {
        $this->service->delete($detail);
        return back()->with('success', 'Bank detail deleted.');
    }
}