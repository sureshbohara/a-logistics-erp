<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\ExchangeRateRequest;
use App\Models\Organization\ExchangeRate;
use App\Services\Organization\ExchangeRateService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ExchangeRateController extends Controller
{
    public function __construct(protected ExchangeRateService $service) {}

    public function index(Request $request){
        return Inertia::render('Organization/ExchangeRates/Index', [
            'exchangeRates' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(ExchangeRateRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Exchange rate created.');
    }

    public function update(ExchangeRateRequest $request, ExchangeRate $exchangeRate){
        $this->service->update($exchangeRate, $request->validated());
        return back()->with('success', 'Exchange rate updated.');
    }

    public function destroy(ExchangeRate $exchangeRate){
        $this->service->delete($exchangeRate);
        return back()->with('success', 'Exchange rate deleted.');
    }
}