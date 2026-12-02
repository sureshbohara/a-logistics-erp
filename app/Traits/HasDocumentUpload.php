<?php

namespace App\Traits;

use App\Models\FileUpload;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

trait HasDocumentUpload
{
    public function documents(): MorphMany
    {
        return $this->morphMany(FileUpload::class, 'uploadable');
    }

    public function uploadDocument(UploadedFile $file, ?string $documentType = null, ?array $metadata = null): FileUpload
    {
        if (!$this->validateDocument($file)) {
            throw new \RuntimeException('Invalid file type or size.');
        }

        $disk = $this->documentDisk();
        $path = $this->documentUploadPath();
        $fileName = $this->generateDocumentName($file);
        $storedPath = $file->storeAs($path, $fileName, $disk);

        return $this->documents()->create([
            'tenant_id'     => $this->tenant_id ?? auth()->user()?->tenant_id,
            'file_name'     => $fileName,
            'original_name' => $file->getClientOriginalName(),
            'mime_type'     => $file->getMimeType(),
            'file_size'     => $file->getSize(),
            'disk'          => $disk,
            'path'          => $storedPath,
            'file_key'      => $storedPath,
            'file_hash'     => hash_file('sha256', $file->path()),
            'metadata'      => array_merge($metadata ?? [], ['document_type' => $documentType]),
            'uploaded_by'   => auth()->id(),
            'uploaded_at'   => now(),
        ]);
    }

    public function deleteDocument(FileUpload $fileUpload): bool
    {
        Storage::disk($fileUpload->disk)->delete($fileUpload->path);
        return $fileUpload->delete();
    }

    public function getDocumentUrl(FileUpload $fileUpload): string
    {
        return Storage::disk($fileUpload->disk)->url($fileUpload->path);
    }

    protected function documentUploadPath(): string
    {
        $tenantId = $this->tenant_id ?? auth()->user()?->tenant_id;
        $modelName = Str::snake(class_basename($this));
        return "tenants/{$tenantId}/{$modelName}/{$this->getKey()}";
    }

    protected function documentDisk(): string
    {
        return config('filesystems.default', 'local');
    }

    protected function generateDocumentName(UploadedFile $file): string
    {
        return now()->format('Ymd_His') . '_' . Str::random(8) . '.' . $file->getClientOriginalExtension();
    }

    protected function validateDocument(UploadedFile $file): bool
    {
        $maxKb = 10240;
        $allowed = [
            'application/pdf', 'image/jpeg', 'image/png', 'image/gif',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ];
        return $file->getSize() <= $maxKb * 1024
            && in_array($file->getMimeType(), $allowed, true);
    }
}