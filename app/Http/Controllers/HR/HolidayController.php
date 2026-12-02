<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Http\Requests\HR\HolidayRequest;
use App\Models\HR\Holiday;
use App\Services\HR\HolidayService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HolidayController extends Controller
{
    public function __construct(protected HolidayService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('HR/Holidays/Index', [
            'holidays' => $this->service->getAll($request->all()),
        ]);
    }

    public function store(HolidayRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Holiday created.');
    }

    public function update(HolidayRequest $request, Holiday $holiday)
    {
        $this->service->update($holiday, $request->validated());
        return back()->with('success', 'Holiday updated.');
    }

    public function destroy(Holiday $holiday)
    {
        $this->service->delete($holiday);
        return back()->with('success', 'Holiday deleted.');
    }
}