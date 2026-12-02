<?php

namespace App\Services\Auth;

use App\Models\Auth\User;
use App\Models\Organization\{Branch, Department, Employee};
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Http\UploadedFile;

class ProfileService extends BaseService
{
    protected array $relations = ['employee', 'tenant'];

    protected function model(): string
    {
        return User::class;
    }


    public function getProfileData(): array
    {
        $user = Auth::user()->load('employee');
        $profileData = $user->toArray();

        if ($user->employee) {
            $profileData = array_merge($profileData, $user->employee->toArray());
        } else {
            $profileData = array_merge($profileData, [
                'first_name'    => null,
                'last_name'     => null,
                'phone'         => null,
                'gender'        => null,
                'date_of_birth' => null,
                'designation'   => null,
                'address'       => null,
                'bio'           => null,
                'profile_image' => null,
            ]);
        }

        return $profileData;
    }



   public function updateProfile(User $user, array $data,?UploadedFile $image = null): void {
    DB::transaction(function () use ($user, $data, $image) {
        $user->update([
            'username' => $data['username'],
            'email' => $data['email'],
        ]);
        $employeeData = [
            'first_name' => $data['first_name'],
            'last_name' => $data['last_name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'gender' => $data['gender'] ?? null,
            'date_of_birth' => $data['date_of_birth'] ?? null,
            'address' => $data['address'] ?? null,
            'bio' => $data['bio'] ?? null,
        ];
        if ($image) {
            $employeeData['profile_image'] = $image->store(
                'avatars',
                'public'
            );
        }
        if ($user->employee) {
            $oldImage = $user->employee->profile_image;
            $user->employee->update($employeeData);
            if (
                $image &&
                $oldImage &&
                Storage::disk('public')->exists($oldImage)
            ) {
                Storage::disk('public')->delete($oldImage);
            }

        } else {
            $headOffice = Branch::where(
                'tenant_id',
                $user->tenant_id
            )
                ->where('is_head_office', true)
                ->first();
            $adminDept = Department::where(
                'tenant_id',
                $user->tenant_id
            )
                ->where('department_code', 'ADMIN')
                ->first();
            $newEmployee = Employee::create([
                'id' => (string) Str::uuid(),
                'tenant_id' => $user->tenant_id,
                'branch_id' => $headOffice?->id,
                'department_id' => $adminDept?->id,
                'employee_code' => 'EMP-' . strtoupper(Str::random(6)),
                'joining_date' => now()->toDateString(),
                'status' => 'active',
                ...$employeeData,
            ]);
            $user->update([
                'employee_id' => $newEmployee->id,
            ]);
        }
        $user->unsetRelation('employee');
    });
   }
 
    public function changePassword(User $user, string $newPassword): void
    {
        $user->update([
            'password'            => Hash::make($newPassword),
            'password_changed_at' => now(),
        ]);
    }
} 