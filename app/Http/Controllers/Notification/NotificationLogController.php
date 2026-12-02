<?php

namespace App\Http\Controllers\Notification;

use App\Http\Controllers\Controller;
use App\Models\Notification\NotificationLog;
use App\Services\Notification\NotificationLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NotificationLogController extends Controller
{
    public function __construct(protected NotificationLogService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Notification/Logs/Index', [
            'logs' => $this->service->getAll($request->all()),
        ]);
    }

    public function show(NotificationLog $log)
    {
        return Inertia::render('Notification/Logs/Show', ['log' => $log]);
    }
}