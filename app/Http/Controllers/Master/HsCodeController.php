<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\Master\HsCodeRequest;
use App\Models\Master\HsCode;
use App\Services\Master\HsCodeService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HsCodeController extends Controller
{
    public function __construct(protected HsCodeService $service) {}

    public function index(Request $request){
        return Inertia::render('Master/HsCodes/Index', [
            'hsCodes' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(HsCodeRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'HS Code created.');
    }

    public function update(HsCodeRequest $request, HsCode $hsCode){
        $this->service->update($hsCode, $request->validated());
        return back()->with('success', 'HS Code updated.');
    }

    public function destroy(HsCode $hsCode){
        $this->service->delete($hsCode);
        return back()->with('success', 'HS Code deleted.');
    }

    public function updateStatus(Request $request, HsCode $hsCode){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($hsCode, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated.');
    }
    
}