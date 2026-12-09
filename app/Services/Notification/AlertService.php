<?php

namespace App\Services\Notification;

use App\Models\Notification\Alert;
use Illuminate\Support\Facades\Auth;

class AlertService
{
    public function getForCurrentUser(array $filters = [])
    {
        $query = Alert::where('user_id', Auth::id())->with('source');

        if (!empty($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('title', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('message', 'like', '%' . $filters['search'] . '%');
            });
        }

        if (!empty($filters['severity'])) {
            $query->where('severity', $filters['severity']);
        }

        if (!empty($filters['read'])) {
            if ($filters['read'] === 'unread') {
                $query->whereNull('read_at');
            } elseif ($filters['read'] === 'read') {
                $query->whereNotNull('read_at');
            }
        }

        return $query->orderBy('created_at', 'desc')->paginate(15);
    }

    public function createAlert(array $data): Alert
    {
        $data['tenant_id'] = $data['tenant_id'] ?? Auth::user()->tenant_id;
        $data['user_id'] = $data['user_id'] ?? Auth::id();
        return Alert::create($data);
    }

    public function markRead(Alert $alert): void
    {
        $alert->update(['read_at' => now()]);
    }

    public function markAllRead(): int
    {
        return Alert::where('user_id', Auth::id())
            ->whereNull('read_at')
            ->update(['read_at' => now()]);
    }

    public function delete(Alert $alert): void
    {
        $alert->delete();
    }
}