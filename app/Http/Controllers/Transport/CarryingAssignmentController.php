<?php

namespace App\Http\Controllers\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\CarryingAssignmentRequest;
use App\Models\Transport\{CarryingOperation, CarryingAssignment};
use App\Services\Transport\CarryingAssignmentService;
use Illuminate\Support\Facades\Auth;

class CarryingAssignmentController extends Controller
{
    public function __construct(protected CarryingAssignmentService $service) {}

    public function store(CarryingAssignmentRequest $request, CarryingOperation $carrying){
        $data = $request->validated();
        $data['carrying_operation_id'] = $carrying->id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['assigned_by'] = Auth::id();
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();
        
        $this->service->create($data);
        return back()->with('success', 'Assignment added successfully.');
    }

    public function update(CarryingAssignmentRequest $request, CarryingOperation $carrying, CarryingAssignment $assignment){
        abort_if($assignment->carrying_operation_id !== $carrying->id, 403, 'Unauthorized action.');
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        $this->service->update($assignment, $data);
        return back()->with('success', 'Assignment updated successfully.');
    }

    public function destroy(CarryingOperation $carrying, CarryingAssignment $assignment){
        abort_if($assignment->carrying_operation_id !== $carrying->id, 403, 'Unauthorized action.'); 
        $this->service->delete($assignment);
        return back()->with('success', 'Assignment deleted successfully.');
    }


}