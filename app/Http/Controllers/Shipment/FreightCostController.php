<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\FreightCostRequest;
use App\Models\Shipment\{Shipment, FreightCost};
use App\Services\Shipment\FreightCostService;
use Illuminate\Support\Facades\Auth;

class FreightCostController extends Controller
{
    public function __construct(protected FreightCostService $service) {}


      public function store(FreightCostRequest $request, Shipment $shipment){
        $data = $request->validated();
        $data['shipment_id'] = $shipment->id;
        $data['tenant_id']   = Auth::user()->tenant_id;
        $data['job_id']      = $shipment->job_id; 
        $data['base_amount'] = ($data['amount'] ?? 0) * ($data['exchange_rate'] ?? 1);
        $data['created_by']  = Auth::id();
        $data['updated_by']  = Auth::id();

        $this->service->create($data);

        return back()->with('success', 'Cost added successfully.');
    }


    public function update(FreightCostRequest $request, Shipment $shipment, FreightCost $cost){
        abort_if($cost->shipment_id !== $shipment->id, 403, 'Unauthorized action.');
        $data = $request->validated();
        $data['base_amount'] = ($data['amount'] ?? 0) * ($data['exchange_rate'] ?? 1);
        $data['updated_by']  = Auth::id();
        if (isset($data['status']) && $data['status'] !== 'approved' && $cost->status === 'approved') {
            $data['approved_by'] = null;
            $data['approved_at'] = null;
        }
        $this->service->update($cost, $data);
        return back()->with('success', 'Cost updated successfully.');
    }


    public function destroy(Shipment $shipment, FreightCost $cost)
    {
        abort_if($cost->shipment_id !== $shipment->id, 403, 'Unauthorized action.');
        $this->service->delete($cost);
        return back()->with('success', 'Cost deleted successfully.');
    }

   
    public function approve(Shipment $shipment, FreightCost $cost)
    {
        abort_if($cost->shipment_id !== $shipment->id, 403, 'Unauthorized action.');
        $this->service->approve($cost);
        return back()->with('success', 'Cost approved successfully.');
    }
}