<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\FreightRateRequest;
use App\Models\Shipment\FreightRate;
use App\Services\Shipment\FreightRateService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FreightRateController extends Controller
{
    public function __construct(protected FreightRateService $service) {}

 
    public function store(FreightRateRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Rate created.');
    }

    public function update(FreightRateRequest $request, FreightRate $rate)
    {
        $this->service->update($rate, $request->validated());
        return back()->with('success', 'Rate updated.');
    }

    public function destroy(FreightRate $rate)
    {
        $this->service->delete($rate);
        return back()->with('success', 'Rate deleted.');
    }

    public function updateStatus(Request $request, FreightRate $rate)
    {
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($rate, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated.');
    }
}