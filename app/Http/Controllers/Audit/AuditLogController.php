<?php

namespace App\Http\Controllers\Audit;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Services\Audit\AuditLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AuditLogController extends Controller
{
    public function __construct(protected AuditLogService $service) {}

   
    public function index(Request $request){
        $logs = $this->service->getAll($request->all());
        $formattedLogs = $logs->getCollection()->map(function ($log) {
            return [
                'id' => $log->id,
                'event' => $log->event,
                'subject_type' => class_basename($log->subject_type),
                'subject_id' => $log->subject_id,
                'user' => $log->user ? [
                    'id' => $log->user->id,
                    'name' => $log->user->username ?? $log->user->email,
                    'email' => $log->user->email,
                ] : null,
                'old_values' => $log->old_values ?? [],
                'new_values' => $log->new_values ?? [],
                'description' => $log->description,
                'ip_address' => $log->ip_address,
                'url' => $log->url,
                'method' => $log->method,
                'tags' => $log->tags ?? [],
                'created_at_human' => $log->created_at->diffForHumans(),
                'created_at_exact' => $log->created_at->format('Y-m-d H:i:s'),
            ];
        });

        return Inertia::render('Audit/Index', [
            'logs' => [
                'data' => $formattedLogs,
                'links' => $logs->linkCollection()->toArray(),
                'total' => $logs->total(),
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
            ],
            'filters' => $request->only(['search', 'event', 'subject_type', 'user_id', 'date_from', 'date_to']),
            ...$this->service->getDropdownData(),
        ]);
    }

 
    public function show(AuditLog $log){
        $log->load('user:id,username,email');
        $oldValues = $log->old_values;
        $newValues = $log->new_values;

        if (is_string($oldValues)) {
            $oldValues = json_decode($oldValues, true) ?? [];
        }
        if (is_string($newValues)) {
            $newValues = json_decode($newValues, true) ?? [];
        }

        return Inertia::render('Audit/Show', [
            'log' => [
                'id' => $log->id,
                'event' => $log->event,
                'subject_type' => class_basename($log->subject_type),
                'subject_id' => $log->subject_id,
                'user' => $log->user ? [
                    'name' => $log->user->username ?? $log->user->email,
                    'email' => $log->user->email,
                ] : null,
                'old_values' => is_array($oldValues) ? $oldValues : [], 
                'new_values' => is_array($newValues) ? $newValues : [],
                'description' => $log->description,
                'ip_address' => $log->ip_address,
                'user_agent' => $log->user_agent,
                'url' => $log->url,
                'method' => $log->method,
                'tags' => is_array($log->tags) ? $log->tags : (json_decode($log->tags, true) ?? []),
                'metadata' => is_array($log->metadata) ? $log->metadata : (json_decode($log->metadata, true) ?? []),
                'created_at_exact' => $log->created_at->format('Y-m-d H:i:s'),
            ],
        ]);
    }

    
}