<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\BranchTransferRequest;
use App\Models\Organization\BranchTransfer;
use App\Services\Organization\BranchTransferService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BranchTransferController extends Controller
{
    public function __construct(protected BranchTransferService $service) {}

    public function index(Request $request){
        return Inertia::render('Organization/BranchTransfers/Index', [
            'transfers' => $this->service->getAll($request->all()),
            'filters'   => $request->only('search', 'status', 'transfer_type'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return Inertia::render('Organization/BranchTransfers/Form', [
            'transfer' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(BranchTransferRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('organization.branch-transfers.index')
            ->with('success', 'Transfer created.');
    }

    public function show(BranchTransfer $branchTransfer){
        return Inertia::render('Organization/BranchTransfers/Show', [
            'transfer' => $branchTransfer->load(['fromBranch', 'toBranch', 'items', 'requestedBy', 'approvedBy','receivedBy']),
        ]);
    }

    public function edit(BranchTransfer $branchTransfer){
        return Inertia::render('Organization/BranchTransfers/Form', [
            'transfer' => $branchTransfer->load('items'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(BranchTransferRequest $request, BranchTransfer $branchTransfer){
        $this->service->update($branchTransfer, $request->validated());
        return redirect()->route('organization.branch-transfers.index')
            ->with('success', 'Transfer updated.');
    }

    public function destroy(BranchTransfer $branchTransfer){
        $this->service->delete($branchTransfer);
        return back()->with('success', 'Transfer deleted.');
    }

    public function approve(BranchTransfer $branchTransfer){
        $this->service->approve($branchTransfer);
        return back()->with('success', 'Transfer approved.');
    }

    public function receive(BranchTransfer $branchTransfer){
        $this->service->receive($branchTransfer);
        return back()->with('success', 'Transfer received.');
    }
}