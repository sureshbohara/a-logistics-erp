<?php

namespace App\Http\Controllers\Customs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customs\GoodsReleaseRequest;
use App\Models\Customs\{CustomsCase, GoodsRelease};
use App\Services\Customs\GoodsReleaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class GoodsReleaseController extends Controller
{
    public function __construct(protected GoodsReleaseService $service) {}

    public function show(CustomsCase $case)
    {
        return response()->json($case->release);
    }


    public function store(GoodsReleaseRequest $request, CustomsCase $case)
    {
        $data = $request->validated();
        $data['customs_case_id'] = $case->id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['released_by'] = Auth::id();
        $data['updated_by'] = Auth::id();


        if ($request->hasFile('release_document')) {
            $data['release_document_key'] = $this->uploadFile(
                $request->file('release_document'),
                $case->id,
                'release_documents'
            );
        }

        if ($request->hasFile('signature_file')) {
            $data['signature_file_key'] = $this->uploadFile(
                $request->file('signature_file'),
                $case->id,
                'signatures'
            );
        }

        if ($case->release) {
            if ($request->hasFile('release_document') && $case->release->release_document_key) {
                Storage::disk('public')->delete($case->release->release_document_key);
            }
            if ($request->hasFile('signature_file') && $case->release->signature_file_key) {
                Storage::disk('public')->delete($case->release->signature_file_key);
            }
            
            $this->service->update($case->release, $data);
            $message = 'Release updated successfully.';
        } else {
            $data['created_by'] = Auth::id();
            $this->service->create($data);
            $message = 'Goods released successfully.';
        }

        $case->update(['status' => 'released', 'updated_by' => Auth::id()]);
        
        return back()->with('success', $message);
    }

    public function update(GoodsReleaseRequest $request, CustomsCase $case){
        abort_if(!$case->release, 404, 'No release record found.');
        
        $data = $request->validated();
        $data['updated_by'] = Auth::id();

        if ($request->hasFile('release_document')) {
            if ($case->release->release_document_key) {
                Storage::disk('public')->delete($case->release->release_document_key);
            }
            $data['release_document_key'] = $this->uploadFile(
                $request->file('release_document'),
                $case->id,
                'release_documents'
            );
        }

        if ($request->hasFile('signature_file')) {
            if ($case->release->signature_file_key) {
                Storage::disk('public')->delete($case->release->signature_file_key);
            }
            $data['signature_file_key'] = $this->uploadFile(
                $request->file('signature_file'),
                $case->id,
                'signatures'
            );
        }

        $this->service->update($case->release, $data);
        return back()->with('success', 'Release updated successfully.');
    }

    private function uploadFile($file, $caseId, $folder){
        $tenantId = Auth::user()->tenant_id;
        $fileName = Str::uuid() . '.' . $file->getClientOriginalExtension();
        
        return $file->storeAs(
            "tenants/{$tenantId}/customs/{$caseId}/{$folder}",
            $fileName,
            'public'
        );
    }
}