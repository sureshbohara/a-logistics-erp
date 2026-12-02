<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\TaxRateRequest;
use App\Models\Master\TaxRate;
use App\Services\Master\TaxRateService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TaxRateController extends Controller
{
    public function __construct(protected TaxRateService $service) {}

    public function index(Request $request){
        return Inertia::render('Master/TaxRates/Index', [
            'taxRates' => $this->service->getAll($request->all()),
        ]);
    }

    public function store(TaxRateRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Tax rate created.');
    }

    public function update(TaxRateRequest $request, TaxRate $taxRate){
        $this->service->update($taxRate, $request->validated());
        return back()->with('success', 'Tax rate updated.');
    }

    public function destroy(TaxRate $taxRate){
        $this->service->delete($taxRate);
        return back()->with('success', 'Tax rate deleted.');
    }

    public function updateStatus(Request $request, TaxRate $taxRate){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($taxRate, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated.');
    }
}