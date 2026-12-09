<?php

namespace App\Services\Master;

use App\Models\Master\FileUpload;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class DocumentService
{
    public function getAll(array $filters = [])
    {
        $tenantId = Auth::user()->tenant_id;

        $query = FileUpload::where('tenant_id', $tenantId)
            ->with(['uploader:id,username,email', 'uploadable']);

        if (!empty($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('original_name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('mime_type', 'like', '%' . $filters['search'] . '%');
            });
        }

        if (!empty($filters['type'])) {
            $query->where('mime_type', 'like', $filters['type'] . '%');
        }

        if (!empty($filters['uploadable_type'])) {
            $query->where('uploadable_type', $filters['uploadable_type']);
        }

        if (!empty($filters['date_from'])) {
            $query->whereDate('uploaded_at', '>=', $filters['date_from']);
        }

        if (!empty($filters['date_to'])) {
            $query->whereDate('uploaded_at', '<=', $filters['date_to']);
        }

        return $query->orderBy('uploaded_at', 'desc')->paginate(20);
    }

    public function delete(FileUpload $file): bool
    {
        Storage::disk($file->disk ?? 'public')->delete($file->path);
        return $file->delete();
    }

    public function getDocumentTypes(): array
    {
        $tenantId = Auth::user()->tenant_id;

        return FileUpload::where('tenant_id', $tenantId)
            ->distinct()
            ->pluck('uploadable_type')
            ->filter()
            ->map(fn($type) => [
                'value' => $type,
                'label' => class_basename($type),
            ])
            ->values()
            ->toArray();
    }

    public function getStats(): array
    {
        $tenantId = Auth::user()->tenant_id;

        return [
            'total_files' => FileUpload::where('tenant_id', $tenantId)->count(),
            'total_size' => FileUpload::where('tenant_id', $tenantId)->sum('file_size'),
            'images' => FileUpload::where('tenant_id', $tenantId)->where('mime_type', 'like', 'image/%')->count(),
            'pdfs' => FileUpload::where('tenant_id', $tenantId)->where('mime_type', 'application/pdf')->count(),
            'others' => FileUpload::where('tenant_id', $tenantId)
                ->where('mime_type', 'not like', 'image/%')
                ->where('mime_type', '!=', 'application/pdf')
                ->count(),
        ];
    }
}