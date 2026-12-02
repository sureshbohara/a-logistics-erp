<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\AirFreightDetailRequest;
use App\Models\Shipment\{Shipment, AirFreightDetail};
use App\Services\Shipment\AirFreightDetailService;

class AirFreightDetailController extends Controller
{
    public function __construct(protected AirFreightDetailService $service) {}

    public function store(AirFreightDetailRequest $request, Shipment $shipment)
    {
        $data = $request->validated();
        $data['shipment_id'] = $shipment->id;
        $this->service->create($data);
        return back()->with('success', 'Air freight detail saved.');
    }

    public function update(AirFreightDetailRequest $request, Shipment $shipment, AirFreightDetail $detail)
    {
        $this->service->update($detail, $request->validated());
        return back()->with('success', 'Air freight detail updated.');
    }
}