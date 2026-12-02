<?php

namespace App\Services\Organization;

use App\Models\Organization\{Employee, Branch, Department, Designation};
use App\Services\BaseService;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\UploadedFile;

class EmployeeService extends BaseService
{
    protected array $searchable = ['employee_code', 'first_name', 'last_name', 'email', 'phone'];
    protected array $filterable = ['status', 'branch_id', 'department_id', 'designation_id', 'employment_type'];
    protected array $relations  = ['branch', 'department', 'designation', 'manager'];

    protected function model(): string
    {
        return Employee::class;
    }

   
    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        if (empty($data['employee_code'])) {
            $data['employee_code'] = 'EMP-' . strtoupper(Str::random(6));
        }
        

        if (isset($data['profile_image']) && $data['profile_image'] instanceof UploadedFile) {
            $data['profile_image'] = $data['profile_image']->store('employee_avatars', 'public');
        }
        
        return parent::create($data);
    }

  
    public function update(\Illuminate\Database\Eloquent\Model $model, array $data): \Illuminate\Database\Eloquent\Model
    {

        if (isset($data['profile_image']) && $data['profile_image'] instanceof UploadedFile) {
            $oldImage = $model->profile_image;
            
 
            $data['profile_image'] = $data['profile_image']->store('employee_avatars', 'public');
            

            if ($oldImage && Storage::disk('public')->exists($oldImage)) {
                Storage::disk('public')->delete($oldImage);
            }
        }

        return parent::update($model, $data);
    }

 
    public function getDropdownData(): array
    {
        return [
            'branches' => Branch::active()
                ->select('id', 'branch_name')
                ->orderBy('branch_name')
                ->get()
                ->map(fn($b) => ['value' => (string) $b->id, 'label' => $b->branch_name])
                ->values(),

            'departments' => Department::active()
                ->select('id', 'department_name')
                ->orderBy('department_name')
                ->get()
                ->map(fn($d) => ['value' => (string) $d->id, 'label' => $d->department_name])
                ->values(),

            'designations' => Designation::active()
                ->select('id', 'designation_name')
                ->orderBy('designation_name')
                ->get()
                ->map(fn($des) => ['value' => (string) $des->id, 'label' => $des->designation_name])
                ->values(),

            'managers' => Employee::active()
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