<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\ShipmentRequest;
use App\Models\Shipment\Shipment;
use App\Services\Shipment\ShipmentService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ShipmentController extends Controller
{
    public function __construct(protected ShipmentService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Shipment/Index', [
            'shipments' => $this->service->getAll($request->all()),
            'filters'   => $request->only('search', 'status', 'shipment_mode'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create()
    {
        return Inertia::render('Shipment/Form', [
            'shipment' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(ShipmentRequest $request)
    {
        $this->service->create($request->validated());
        return redirect()->route('shipment.index')->with('success', 'Shipment created successfully.');
    }

    public function show(Shipment $shipment){
        return Inertia::render('Shipment/Show', [
            'shipment' => $shipment->load([
                'customer', 'job', 'branch', 'currency',
                'originCountry', 'destinationCountry',
                'originLocation', 'destinationLocation',
                'routes.carrier', 'routes.originLocation', 'routes.destinationLocation',
                'bookings.carrier', 'containers.packages', 'packages.container',
                'trackings', 'shipmentDocuments',
                'airFreightDetail', 'seaFreightDetail', 'landFreightDetail',
                'freightCosts.currency', 'freightCosts.supplier',
            ]),
            'countries' => \App\Models\Organization\Country::active()
                ->select('id', 'country_name')
                ->get()
                ->map(fn($c) => [
                    'value' => $c->country_name,
                    'label' => $c->country_name,
                ])->values(),

            'locations' => \App\Models\Master\Location::active()
                ->with('country:id,country_name')
                ->select('id', 'location_code', 'location_name', 'country_id')
                ->get()
                ->map(fn($l) => [
                    'value'         => (string) $l->id,
                    'label'         => "{$l->location_code} - {$l->location_name}",
                    'location_name' => $l->location_name,
                    'location_code' => $l->location_code,
                    'country_name'  => $l->country?->country_name ?? '',
                ])->values(),

            'suppliers' => \App\Models\CRM\Supplier::active()
                ->select('id', 'company_name')
                ->get()
                ->map(fn($s) => [
                    'id'           => (string) $s->id,
                    'company_name' => $s->company_name,
                    'value'        => (string) $s->id,
                    'label'        => $s->company_name,
                ])->values(),

            'hsCodes' => \App\Models\Master\HsCode::active()
                ->select('id', 'hs_code', 'description')
                ->orderBy('hs_code')
                ->get()
                ->map(fn($h) => [
                    'value'       => (string) $h->id,
                    'code'        => $h->hs_code,
                    'label'       => "{$h->hs_code} - " . \Illuminate\Support\Str::limit($h->description, 60),
                    'description' => $h->description,
                ])->values(),

   
            'currencies' => \App\Models\Master\Currency::active()
                ->select('id', 'code', 'name', 'symbol')
                ->orderBy('code')
                ->get()
                ->map(fn($c) => [
                    'id'     => (string) $c->id,
                    'value'  => (string) $c->id,
                    'code'   => $c->code,
                    'name'   => $c->name,
                    'symbol' => $c->symbol,
                    'label'  => "{$c->code} - {$c->name}",
                ])->values(),
        ]);
    }

    public function edit(Shipment $shipment)
    {
        return Inertia::render('Shipment/Form', [
            'shipment' => $shipment,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(ShipmentRequest $request, Shipment $shipment)
    {
        $this->service->update($shipment, $request->validated());
        return redirect()->route('shipment.index')->with('success', 'Shipment updated successfully.');
    }

    public function destroy(Shipment $shipment)
    {
        $this->service->delete($shipment);
        return back()->with('success', 'Shipment deleted successfully.');
    }

    public function updateStatus(Request $request, Shipment $shipment)
    {
        $request->validate(['status' => 'required|in:draft,booked,in_transit,arrived,customs_hold,delivered,cancelled']);
        $this->service->update($shipment, ['status' => $request->status]);
        return back()->with('success', 'Status updated successfully.');
    }
}