<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\SalaryComponentRequest;
use App\Models\HR\SalaryComponent;
use App\Services\HR\SalaryComponentService;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SalaryComponentController extends Controller
{
    public function __construct(protected SalaryComponentService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('HR/SalaryComponents/Index', [
            'components' => $this->service->getAll($request->all()),
        ]);
    }

    public function store(SalaryComponentRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Component created.');
    }

    public function update(SalaryComponentRequest $request, SalaryComponent $salary_component){
        $this->service->update($salary_component, $request->validated());
        return back()->with('success', 'Component updated.');
    }

    public function destroy(SalaryComponent $salary_component){
        try {
            $deleted = $this->service->delete($salary_component);
        } catch (QueryException $e) {
            return back()->with('error', 'This component is in use and cannot be deleted.');
        }
        if (! $deleted) {
            return back()->with('error', 'Failed to delete component.');
        }
        return back()->with('success', 'Component deleted.');
    }
    
}