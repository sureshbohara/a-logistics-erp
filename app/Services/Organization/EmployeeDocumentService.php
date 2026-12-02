<?php

namespace App\Services\Organization;

use App\Models\Organization\{EmployeeDocument, Employee};
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\UploadedFile;

class EmployeeDocumentService extends BaseService
{
    protected array $filterable = ['employee_id', 'document_type'];
    protected array $relations  = ['employee'];

    protected function model(): string
    {
        return EmployeeDocument::class;
    }

 
    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        if (isset($data['file']) && $data['file'] instanceof UploadedFile) {
            $data['file_key'] = $data['file']->store('employee_documents', 'public');
            unset($data['file']); // DB मा object save हुनबाट रोक्न
        }
        $data['uploaded_by'] = Auth::id();

        return parent::create($data);
    }

    public function update(\Illuminate\Database\Eloquent\Model $model, array $data): \Illuminate\Database\Eloquent\Model
    {
        if (isset($data['file']) && $data['file'] instanceof UploadedFile) {
            $oldFile = $model->file_key;
            
            $data['file_key'] = $data['file']->store('employee_documents', 'public');
            unset($data['file']);
            
            if ($oldFile && Storage::disk('public')->exists($oldFile)) {
                Storage::disk('public')->delete($oldFile);
            }
        }

        return parent::update($model, $data);
    }

    public function delete(\Illuminate\Database\Eloquent\Model $model): bool
    {
        if ($model->file_key && Storage::disk('public')->exists($model->file_key)) {
            Storage::disk('public')->delete($model->file_key);
        }
        
        return parent::delete($model);
    }


    public function getDropdownData(): array
    {
        return [
            'employees' => Employee::active()
                ->select('id', 'first_name', 'last_name')
                ->orderBy('first_name')
                ->get()
                ->map(fn($emp) => [
                    'value' => (string) $emp->id,
                    'label' => trim("{$emp->first_name} {$emp->last_name}") ?: 'Unknown Employee'
                ])
                ->values(),
        ];
    }
}