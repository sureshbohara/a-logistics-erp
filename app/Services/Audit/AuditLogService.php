<?php

namespace App\Services\Audit;

use App\Models\AuditLog;
use App\Models\Auth\User;
use Illuminate\Support\Facades\Auth;

class AuditLogService
{
    public function getAll(array $filters = [])
    {
        $query = AuditLog::where('tenant_id', Auth::user()->tenant_id)
            ->with('user:id,username,email');

        if (!empty($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('event', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('subject_type', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('ip_address', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('description', 'like', '%' . $filters['search'] . '%');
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

        return $query->orderBy('created_at', 'desc')->paginate(20);
    }

    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;

        $events = AuditLog::where('tenant_id', $tenantId)
            ->distinct()->pluck('event')
            ->map(fn($e) => ['value' => $e, 'label' => ucfirst($e)])
            ->values()->toArray();

        $subjectTypes = AuditLog::where('tenant_id', $tenantId)
            ->distinct()->pluck('subject_type')
            ->map(fn($t) => ['value' => $t, 'label' => class_basename($t)])
            ->values()->toArray();

        $users = User::where('tenant_id', $tenantId)
            ->select('id', 'username', 'email')
            ->get()
            ->map(fn($u) => ['value' => (string) $u->id, 'label' => $u->username ?? $u->email])
            ->values()->toArray();

        return compact('events', 'subjectTypes', 'users');
    }
}