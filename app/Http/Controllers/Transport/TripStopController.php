<?php

namespace App\Http\Controllers\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\TripStopRequest;
use App\Models\Transport\{Trip, TripStop};
use App\Services\Transport\TripStopService;
use Illuminate\Support\Facades\Auth;

class TripStopController extends Controller
{
    public function __construct(protected TripStopService $service) {}

    public function store(TripStopRequest $request, Trip $trip){
        $data = $request->validated();
        $data['trip_id'] = $trip->id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();
        
        $this->service->create($data);
        return back()->with('success', 'Stop added successfully.');
    }

    public function update(TripStopRequest $request, Trip $trip, TripStop $stop){
        abort_if($stop->trip_id !== $trip->id, 403, 'Unauthorized action.'); 
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        
        $this->service->update($stop, $data);
        return back()->with('success', 'Stop updated successfully.');
    }

    public function destroy(Trip $trip, TripStop $stop){
        abort_if($stop->trip_id !== $trip->id, 403, 'Unauthorized action.');
        $this->service->delete($stop);
        return back()->with('success', 'Stop deleted successfully.');
    }
}