<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\LocationRequest;
use App\Models\Master\Location;
use App\Services\Master\LocationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LocationController extends Controller
{
    public function __construct(protected LocationService $service) {}

    public function index(Request $request){
        return Inertia::render('Master/Locations/Index', [
            'locations' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(LocationRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Location created.');
    }

    public function update(LocationRequest $request, Location $location){
        $this->service->update($location, $request->validated());
        return back()->with('success', 'Location updated.');
    }

    public function destroy(Location $location){
        $this->service->delete($location);
        return back()->with('success', 'Location deleted.');
    }

    public function updateStatus(Request $request, Location $location){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($location, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated.');
    }
}