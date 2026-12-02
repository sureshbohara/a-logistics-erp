<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\ChargeCodeRequest;
use App\Models\Master\ChargeCode;
use App\Services\Master\ChargeCodeService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ChargeCodeController extends Controller
{
    public function __construct(protected ChargeCodeService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Master/ChargeCodes/Index', [
            'chargeCodes' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(ChargeCodeRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Charge code created.');
    }

    public function update(ChargeCodeRequest $request, ChargeCode $chargeCode){
        $this->service->update($chargeCode, $request->validated());
        return back()->with('success', 'Charge code updated.');
    }

    public function destroy(ChargeCode $chargeCode){
        $this->service->delete($chargeCode);
        return back()->with('success', 'Charge code deleted.');
    }

    public function updateStatus(Request $request, ChargeCode $chargeCode){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($chargeCode, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated.');
    }
}