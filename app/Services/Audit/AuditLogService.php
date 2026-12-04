<?php

namespace App\Services\Audit;

use App\Models\AuditLog;
use Illuminate\Pagination\LengthAwarePaginator;

class AuditLogService
{
    protected array $searchable = ['event', 'subject_type', 'description', 'ip_address'];
    protected array $filterable = ['event', 'subject_type', 'user_id'];

   
    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = AuditLog::query()->with('user:id,username,email');

   
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                foreach ($this->searchable as $field) {
                    $q->orWhere($field, 'like', "%{$search}%");
                }
            });
        }

 
        if (!empty($filters['event'])) {
            $query->where('event', $filters['event']);
        }

    
        if (!empty($filters['subject_type'])) {
            $query->where('subject_type', $filters['subject_type']);
        }


        if (!empty($filters['user_id'])) {
            $query->where('user_id', $filters['user_id']);
        }


        if (!empty($filters['date_from'])) {
            $query->whereDate('created_at', '>=', $filters['date_from']);
        }
        if (!empty($filters['date_to'])) {
            $query->whereDate('created_at', '<=', $filters['date_to']);
        }

        return $query->latest('created_at')->paginate($perPage)->withQueryString();
    }

 
    public function getDropdownData(): array
    {
        $subjectTypes = AuditLog::query()
            ->select('subject_type')
            ->distinct()
            ->pluck('subject_type')
            ->map(function ($type) {
                return [
                    'value' => $type,
                    'label' => class_basename($type), 
                ];
            })
            ->values()
            ->toArray();

   
        $users = \App\Models\Auth\User::query()
            ->whereIn('id', AuditLog::query()->select('user_id')->distinct())
            ->select('id', 'username', 'email')
            ->get()
            ->map(function ($user) {
                return [
                    'value' => (string) $user->id,
                    'label' => $user->username ?? $user->email,
                ];
            })
            ->values()
            ->toArray();

        return [
            'subjectTypes' => $subjectTypes,
            'users' => $users,
            'events' => [
                ['value' => 'created', 'label' => 'Created'],
                ['value' => 'updated', 'label' => 'Updated'],
                ['value' => 'deleted', 'label' => 'Deleted'],
            ],
        ];
    }
}