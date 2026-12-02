<?php

namespace App\Services\Notification;

use App\Models\Notification\Alert;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class AlertService extends BaseService
{
    protected array $filterable = ['severity', 'alert_type', 'user_id'];
    protected string $defaultSort = 'created_at';

    protected function model(): string
    {
        return Alert::class;
    }

    public function getForCurrentUser(array $filters = [], int $perPage = 20)
    {
        return Alert::query()
            ->forCurrentUser()
            ->active()
            ->when($filters['severity'] ?? null, fn ($q, $s) => $q->severity($s))
            ->when(($filters['read'] ?? null) === 'unread', fn ($q) => $q->unread())
            ->when(($filters['read'] ?? null) === 'read', fn ($q) => $q->read())
            ->when($filters['search'] ?? null, fn ($q, $s) =>
                $q->where(fn ($sub) =>
                    $sub->where('title', 'like', "%{$s}%")
                        ->orWhere('message', 'like', "%{$s}%")
                )
            )
            ->latest()
            ->paginate($perPage)
            ->withQueryString();
    }

    public function markRead(Alert $alert): Alert
    {
        if (is_null($alert->read_at)) {
            $alert->update(['read_at' => now()]);
        }
        return $alert->refresh();
    }

    public function markAllRead(): int
    {
        return Alert::forCurrentUser()->unread()->update(['read_at' => now()]);
    }

    public function createAlert(array $data): Alert
    {
        $data['tenant_id'] = $data['tenant_id'] ?? Auth::user()->tenant_id;
        $data['user_id']   = $data['user_id']   ?? Auth::id();
        return parent::create($data);
    }

    public function getUnreadCount(): int
    {
        return Alert::forCurrentUser()->unread()->active()->count();
    }
}