<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\CountryRequest;
use App\Models\Master\Country;
use App\Services\Organization\CountryService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CountryController extends Controller
{
    public function __construct(protected CountryService $service) {}

    public function index(Request $request){
        return Inertia::render('Organization/Countries/Index', [
            'countries' => $this->service->getAll($request->all()),
        ]);
    }

    public function store(CountryRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Country created.');
    }

    public function update(CountryRequest $request, Country $country){
        $this->service->update($country, $request->validated());
        return back()->with('success', 'Country updated.');
    }

    public function destroy(Country $country){
        $this->service->delete($country);
        return back()->with('success', 'Country deleted.');
    }

    public function updateStatus(Request $request, Country $country){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($country, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated.');
    }
}