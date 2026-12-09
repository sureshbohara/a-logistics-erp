<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Models\Master\FileUpload;
use App\Services\Master\DocumentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class DocumentController extends Controller
{
    public function __construct(protected DocumentService $service) {}

    public function index(Request $request){
        return Inertia::render('Master/Documents/Index', [
            'documents' => $this->service->getAll($request->all()),
            'filters' => $request->only(['search', 'type', 'uploadable_type', 'date_from', 'date_to']),
            'documentTypes' => $this->service->getDocumentTypes(),
            'stats' => $this->service->getStats(),
        ]);
    }

    public function download(FileUpload $document){
        abort_unless($document->tenant_id === auth()->user()->tenant_id, 403);
        
        return Storage::disk($document->disk ?? 'public')
            ->download($document->path, $document->original_name);
    }

    public function preview(FileUpload $document){
        abort_unless($document->tenant_id === auth()->user()->tenant_id, 403);
        
        return Storage::disk($document->disk ?? 'public')
            ->response($document->path);
    }

    public function destroy(FileUpload $document){
        abort_unless($document->tenant_id === auth()->user()->tenant_id, 403);
        
        $this->service->delete($document);
        return back()->with('success', 'Document deleted successfully.');
    }
}