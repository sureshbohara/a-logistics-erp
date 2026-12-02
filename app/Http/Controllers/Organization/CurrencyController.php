<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\CurrencyRequest;
use App\Models\Master\Currency;
use App\Services\Organization\CurrencyService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CurrencyController extends Controller
{
    public function __construct(protected CurrencyService $service) {}

    public function index(Request $request){
        return Inertia::render('Organization/Currencies/Index', [
            'currencies' => $this->service->getAll($request->all()),
        ]);
    }

    public function store(CurrencyRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Currency created.');
    }

    public function update(CurrencyRequest $request, Currency $currency){
        $this->service->update($currency, $request->validated());
        return back()->with('success', 'Currency updated.');
    }

    public function destroy(Currency $currency){
        $this->service->delete($currency);
        return back()->with('success', 'Currency deleted.');
    }

    public function updateStatus(Request $request, Currency $currency){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($currency, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated.');
    }
}