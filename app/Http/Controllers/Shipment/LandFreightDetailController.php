<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\LandFreightDetailRequest;
use App\Models\Shipment\{Shipment, LandFreightDetail};
use App\Services\Shipment\LandFreightDetailService;

class LandFreightDetailController extends Controller
{
    public function __construct(protected LandFreightDetailService $service) {}

    public function store(LandFreightDetailRequest $request, Shipment $shipment){
       $data = $request->validated();
        $data['shipment_id'] = $shipment->id;
        $data['tenant_id'] = auth()->user()->tenant_id;
        
        if (auth()->check()) {
            $data['created_by'] = auth()->id();
            $data['updated_by'] = auth()->id();
        }

        $this->service->create($data);
        return back()->with('success', 'Land freight detail saved successfully.');
    }

    public function update(LandFreightDetailRequest $request, Shipment $shipment, LandFreightDetail $detail){
        $data = $request->validated();
        if (auth()->check()) {
            $data['updated_by'] = auth()->id();
        }
        $this->service->update($detail, $data);
        return back()->with('success', 'Land freight detail updated successfully.');
    }
    
}