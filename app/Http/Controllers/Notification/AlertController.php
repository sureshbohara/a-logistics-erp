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

    public function recent()
    {
        $userId = Auth::id();
        
        $unreadCount = Alert::where('user_id', $userId)->whereNull('read_at')->count();
        
        $alerts = Alert::where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($alert) {
                return [
                    'id' => $alert->id,
                    'title' => $alert->title,
                    'message' => $alert->message,
                    'priority' => $alert->severity ?? 'info', 
                    'is_read' => !is_null($alert->read_at),
                    'created_at' => $alert->created_at->diffForHumans(),
                ];
            });

        return response()->json([
            'notifications' => $alerts,
            'unread_count' => $unreadCount,
        ]);
    }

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
        return back()->with('success', 'Alert created successfully.');
    }

    public function destroy(Alert $alert)
    {
        abort_unless($alert->user_id === Auth::id(), 403);
        $this->service->delete($alert);
        return back()->with('success', 'Alert deleted successfully.');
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
        return back()->with('success', $count > 0 ? "{$count} notifications marked as read." : 'No unread notifications.');
    }
}