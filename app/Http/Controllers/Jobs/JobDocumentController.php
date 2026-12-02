<?php

namespace App\Http\Controllers\Jobs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Jobs\JobDocumentRequest;
use App\Models\Jobs\Job;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class JobDocumentController extends Controller
{

    public function store(JobDocumentRequest $request, Job $job){
        $file = $request->file('file');
        $tenantId = Auth::user()->tenant_id;
        $fileName = Str::uuid() . '.' . $file->getClientOriginalExtension();
        $path = $file->storeAs(
            "tenants/{$tenantId}/jobs/{$job->id}/documents",
            $fileName,
            'public'
        );
        $job->jobDocuments()->create([
            'tenant_id' => $tenantId,
            'document_type' => $request->document_type,
            'document_name' => $request->document_name,
            'file_key' => $path,
            'file_size' => $file->getSize(),
            'mime_type' => $file->getMimeType(),
            'version' => $request->version ?? 1,
            'uploaded_by' => Auth::id(),
            'uploaded_at' => now(),
        ]);
        return back()->with('success', 'Document uploaded successfully.');
    }

    

    public function destroy(Job $job, $document){
        $document = $job->jobDocuments()->findOrFail($document);
        Storage::disk('public')->delete($document->file_key);
        $document->delete();
        return back()->with('success', 'Document deleted successfully.');
    }
}