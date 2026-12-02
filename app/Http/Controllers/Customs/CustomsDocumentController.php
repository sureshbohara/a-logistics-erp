<?php

namespace App\Http\Controllers\Customs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customs\CustomsDocumentRequest;
use App\Models\Customs\{CustomsCase, CustomsDocument};
use App\Services\Customs\CustomsDocumentService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CustomsDocumentController extends Controller
{
    public function __construct(protected CustomsDocumentService $service) {}

    public function store(CustomsDocumentRequest $request, CustomsCase $case){
        $file = $request->file('file');
        $tenantId = Auth::user()->tenant_id;

        $fileName = Str::uuid() . '.' . $file->getClientOriginalExtension();

        $path = $file->storeAs(
            "tenants/{$tenantId}/customs/{$case->id}/documents",
            $fileName,
            'public'
        );

        $this->service->create([
            'tenant_id'           => $tenantId,
            'customs_case_id'     => $case->id,
            'document_type'       => $request->document_type,
            'document_number'     => $request->document_number,
            'file_key'            => $path,
            'issue_date'          => $request->issue_date,
            'expiry_date'         => $request->expiry_date,
            'verification_status' => $request->verification_status ?? 'pending',
            'remarks'             => $request->remarks,
            'created_by'          => Auth::id(),
            'updated_by'          => Auth::id(),
        ]);

        return back()->with('success', 'Document uploaded successfully.');
    }

    public function update(CustomsDocumentRequest $request, CustomsCase $case, CustomsDocument $document){
        abort_if($document->customs_case_id !== $case->id, 403, 'Unauthorized action.');
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        if ($request->hasFile('file')) {
            if ($document->file_key) {
                Storage::disk('public')->delete($document->file_key);
            }
            $file = $request->file('file');
            $fileName = Str::uuid() . '.' . $file->getClientOriginalExtension();
            $data['file_key'] = $file->storeAs(
                "tenants/" . Auth::user()->tenant_id . "/customs/{$case->id}/documents",
                $fileName,
                'public'
            );
        }
        $this->service->update($document, $data);
        return back()->with('success', 'Document updated successfully.');
    }

    public function destroy(CustomsCase $case, CustomsDocument $document){
        abort_if($document->customs_case_id !== $case->id, 403, 'Unauthorized action.');
        if ($document->file_key) {
            Storage::disk('public')->delete($document->file_key);
        }
        $this->service->delete($document);
        return back()->with('success', 'Document deleted successfully.');
    }
}