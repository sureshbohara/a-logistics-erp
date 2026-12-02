<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\ShipmentDocumentRequest;
use App\Models\Shipment\{Shipment, ShipmentDocument};
use App\Services\Shipment\ShipmentDocumentService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ShipmentDocumentController extends Controller
{
    public function __construct(protected ShipmentDocumentService $service) {}

    public function store(ShipmentDocumentRequest $request, Shipment $shipment){
        $file = $request->file('file');
        $tenantId = Auth::user()->tenant_id;

        $fileName = Str::uuid() . '.' . $file->getClientOriginalExtension();
    
        $path = $file->storeAs(
            "tenants/{$tenantId}/shipments/{$shipment->id}/documents",
            $fileName,
            'public'
        );
        $shipment->shipmentDocuments()->create([
            'tenant_id'       => $tenantId,
            'document_type'   => $request->document_type,
            'document_number' => $request->document_number,
            'document_name'   => $request->document_name,
            'file_key'        => $path,
            'file_size'       => $file->getSize(),
            'mime_type'       => $file->getMimeType(),
            'issue_date'      => $request->issue_date,
            'expiry_date'     => $request->expiry_date,
            'uploaded_by'     => Auth::id(),
            'uploaded_at'     => now(),
        ]);

        return back()->with('success', 'Document uploaded successfully.');
    }

    public function destroy(Shipment $shipment, ShipmentDocument $document){
        abort_if($document->shipment_id !== $shipment->id, 403, 'Unauthorized action.');
        Storage::disk('public')->delete($document->file_key);
        $document->delete();
        return back()->with('success', 'Document deleted successfully.');
    }

    
}