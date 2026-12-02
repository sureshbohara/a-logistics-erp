<?php

namespace App\Http\Controllers\Notification;

use App\Http\Controllers\Controller;
use App\Http\Requests\Notification\AlertRequest;
use App\Models\Notification\Alert;
use App\Services\Notification\AlertService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class AlertController extends Controller
{
    public function __construct(protected AlertService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Notification/Alerts/Index', [
            'alerts'  => $this->service->getForCurrentUser($request->all()),
            'filters' => $request->only('search', 'severity', 'read'),
        ]);
    }

    public function show(Alert $alert)
    {
        abort_unless($alert->user_id === Auth::id(), 403);
        return Inertia::render('Notification/Alerts/Show', ['alert' => $alert]);
    }

    public function store(AlertRequest $request)
    {
        $this->service->createAlert($request->validated());
        return back()->with('success', 'Alert created.');
    }

    public function destroy(Alert $alert)
    {
        abort_unless($alert->user_id === Auth::id(), 403);
        $this->service->delete($alert);
        return back()->with('success', 'Alert deleted.');
    }

    public function markRead(Alert $alert)
    {
        abort_unless($alert->user_id === Auth::id(), 403);
        $this->service->markRead($alert);
        return back();
    }

    public function markAllRead()
    {
        $count = $this->service->markAllRead();
        return back()->with('success', $count > 0 ? "{$count} marked as read." : 'No unread notifications.');
    }
}