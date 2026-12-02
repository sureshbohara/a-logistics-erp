<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\SeaFreightDetailRequest;
use App\Models\Shipment\{Shipment, SeaFreightDetail};
use App\Services\Shipment\SeaFreightDetailService;

class SeaFreightDetailController extends Controller
{
    public function __construct(protected SeaFreightDetailService $service) {}

    public function store(SeaFreightDetailRequest $request, Shipment $shipment)
    {
        $data = $request->validated();
        $data['shipment_id'] = $shipment->id;
        $this->service->create($data);
        return back()->with('success', 'Sea freight detail saved.');
    }

    public function update(SeaFreightDetailRequest $request, Shipment $shipment, SeaFreightDetail $detail)
    {
        $this->service->update($detail, $request->validated());
        return back()->with('success', 'Sea freight detail updated.');
    }
}