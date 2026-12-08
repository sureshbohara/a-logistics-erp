<?php

namespace App\Http\Controllers\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\TripRequest;
use App\Models\Transport\Trip;
use App\Services\Transport\TripService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Barryvdh\DomPDF\Facade\Pdf;
class TripController extends Controller
{
    public function __construct(protected TripService $service) {}

    public function index(Request $request){
        return inertia('Transport/Trips/Index', [
            'trips'   => $this->service->getAll($request->all()),
            'filters' => $request->only('search', 'status', 'trip_type'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return inertia('Transport/Trips/Form', [
            'trip' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(TripRequest $request){
        $data = $request->validated();
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();
        
        $this->service->create($data);
        return redirect()->route('transport.trips.index')->with('success', 'Trip created successfully.');
    }

    public function show(Trip $trip){
        return inertia('Transport/Trips/Show', [
            'trip' => $trip->load([
                'branch', 'job', 'shipment', 'vehicle', 'driver', 'helper', 
                'stops', 'fuelRecords.currency'
            ]),
            'locations'  => \App\Models\Master\Location::active()->select('id', 'location_name')->get(),
            'currencies' => \App\Models\Organization\Currency::active()->select('id', 'code', 'name')->get(),
        ]);
    }

    public function edit(Trip $trip){
        return inertia('Transport/Trips/Form', [
            'trip' => $trip,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(TripRequest $request, Trip $trip){
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        
        $this->service->update($trip, $data);
        return redirect()->route('transport.trips.index')->with('success', 'Trip updated successfully.');
    }

    public function destroy(Trip $trip){
        $this->service->delete($trip);
        return back()->with('success', 'Trip deleted successfully.');
    }

    public function updateStatus(Request $request, Trip $trip){
        $request->validate(['status' => 'required|in:scheduled,in_progress,paused,completed,cancelled']);
        $this->service->update($trip, [
            'status' => $request->status,
            'updated_by' => Auth::id(),
        ]);
        return back()->with('success', 'Status updated successfully.');
    }



    public function downloadPdf(Trip $trip){
        $trip->load([
            'vehicle', 
            'driver', 
            'helper', 
            'job.customer.addresses',
            'job.customer.contacts',
            'shipment.customer.addresses',
            'shipment.customer.contacts',
        ]);
        $company = [
            'name' => $trip->tenant->name ?? 'Your Company',
            'address' => $trip->tenant->address ?? '',
            'pan_number' => $trip->tenant->pan_number ?? '',
            'phone' => $trip->tenant->phone ?? '',
            'email' => $trip->tenant->email ?? '',
        ];
        $pdf = Pdf::loadView('pdf.trip-sheet', [
            'trip' => $trip,
            'company' => $company,
        ]);
        $pdf->setPaper('a4', 'portrait');
        $filename = 'TripSheet-' . $trip->trip_number . '.pdf';
        
        return $pdf->download($filename);
    }


    public function previewPdf(Trip $trip){
        $trip->load([
            'vehicle', 
            'driver', 
            'helper', 
            'job.customer.addresses',
            'job.customer.contacts',
            'shipment.customer.addresses',
            'shipment.customer.contacts',
        ]);
        $company = [
            'name' => $trip->tenant->name ?? 'Your Company',
            'address' => $trip->tenant->address ?? '',
            'pan_number' => $trip->tenant->pan_number ?? '',
            'phone' => $trip->tenant->phone ?? '',
            'email' => $trip->tenant->email ?? '',
        ];
        $pdf = Pdf::loadView('pdf.trip-sheet', [
            'trip' => $trip,
            'company' => $company,
        ]);
        $pdf->setPaper('a4', 'portrait');
        return $pdf->stream('TripSheet-' . $trip->trip_number . '.pdf');
    }



}