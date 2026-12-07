<?php

namespace App\Http\Controllers\Customs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customs\CustomsCaseRequest;
use App\Models\Customs\CustomsCase;
use App\Services\Customs\CustomsCaseService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CustomsCaseController extends Controller
{
    public function __construct(protected CustomsCaseService $service) {}

    public function index(Request $request){
        return Inertia::render('Customs/Index', [
            'cases'   => $this->service->getAll($request->all()),
            'filters' => $request->only('search', 'status', 'declaration_type'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return Inertia::render('Customs/Form', [
            'customsCase' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(CustomsCaseRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('customs.cases.index')->with('success', 'Customs case created successfully.');
    }

    public function show(CustomsCase $case){
        return Inertia::render('Customs/Show', [
            'case' => $case->load([
                'customer', 'job', 'branch', 'country', 'assignedEmployee',
                'items.currency', 'items.hsCodeRef', 'items.countryOfOrigin',
                'customsDocuments.verifiedBy',
                'declarations.currency', 'declarations.submittedBy', 'declarations.approvedBy',
                'dutyTaxes.currency', 'dutyTaxes.customsItem',
                'payments.currency',
                'release.releasedBy',
            ]),

            'canBeReleased' => $this->service->canBeReleased($case),

            'currencies' => \App\Models\Organization\Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn($c) => [
                    'id'    => (string) $c->id,
                    'value' => (string) $c->id,
                    'code'  => $c->code,
                    'name'  => $c->name,
                    'label' => "{$c->code} - {$c->name}",
                ])->values(),

            'hsCodes' => \App\Models\Master\HsCode::active()
                ->select('id', 'hs_code', 'description')
                ->get()
                ->map(fn($h) => [
                    'value'       => (string) $h->id,
                    'hs_code'     => $h->hs_code,
                    'description' => $h->description,
                    'label'       => "{$h->hs_code} - {$h->description}",
                ])->values(),

            'countries' => \App\Models\Organization\Country::active()
                ->select('id', 'country_name')
                ->get()
                ->map(fn($c) => [
                    'value' => (string) $c->id,
                    'label' => $c->country_name,
                ])->values(),
        ]);
    }

    public function edit(CustomsCase $case){
        return Inertia::render('Customs/Form', [
            'customsCase' => $case,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(CustomsCaseRequest $request, CustomsCase $case){
        $this->service->update($case, $request->validated());
        return redirect()->route('customs.cases.index')->with('success', 'Customs case updated successfully.');
    }

    public function destroy(CustomsCase $case){
        $this->service->delete($case);
        return back()->with('success', 'Customs case deleted successfully.');
    }

    public function updateStatus(Request $request, CustomsCase $case){
        $request->validate([
            'status' => 'required|in:draft,documents_pending,documents_verified,declaration_submitted,duty_assessed,duty_paid,inspection_required,inspection_completed,cleared,released,held,cancelled',
        ]);

        $this->service->update($case, [
            'status' => $request->status,
        ]);

        return back()->with('success', 'Status updated successfully.');
    }
}