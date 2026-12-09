<?php

namespace App\Services\Notification;

use App\Models\Notification\NotificationLog;
use Illuminate\Support\Facades\Auth;

class NotificationLogService
{
    public function getAll(array $filters = [])
    {
        $query = NotificationLog::where('tenant_id', Auth::user()->tenant_id)->with('user');

        if (!empty($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('subject', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('recipient', 'like', '%' . $filters['search'] . '%');
            });
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['channel'])) {
            $query->where('channel', $filters['channel']);
        }

        return $query->orderBy('created_at', 'desc')->paginate(15);
    }
}