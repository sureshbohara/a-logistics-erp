<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\EmployeeDocumentRequest;
use App\Models\Organization\EmployeeDocument;
use App\Services\Organization\EmployeeDocumentService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EmployeeDocumentController extends Controller
{
    public function __construct(protected EmployeeDocumentService $service) {}

    public function index(Request $request){
        return Inertia::render('Organization/EmployeeDocuments/Index', [
            'documents' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(EmployeeDocumentRequest $request){
        $this->service->create($request->validated());
        return back()->with('success', 'Document uploaded successfully.');
    }

    public function update(EmployeeDocumentRequest $request, EmployeeDocument $employeeDocument){
        $this->service->update($employeeDocument, $request->validated());
        return back()->with('success', 'Document updated successfully.');
    }

    public function destroy(EmployeeDocument $employeeDocument){
        $this->service->delete($employeeDocument);
        return back()->with('success', 'Document deleted successfully.');
    }
}