<?php

namespace App\Http\Middleware;

use App\Models\Notification\Alert;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $user = $request->user();

        // ─── Roles ─────────────────────────────
        $roles = $user ? $user->roles()->pluck('role_name')->toArray() : [];

        // ─── Permissions (use permission_code for menu matching) ───
        $permissions = [];
        if ($user) {
            $permissions = $user->roles()
                ->with('permissions')
                ->get()
                ->pluck('permissions')
                ->flatten()
                ->unique('id')
                ->pluck('permission_code') 
                ->filter()
                ->values()
                ->toArray();
        }

        // ─── Unread alerts count (explicit user_id to avoid auth() timing) ───
        $unreadAlertsCount = 0;
        if ($user) {
            $unreadAlertsCount = Alert::query()
                ->where('user_id', $user->id)
                ->whereNull('read_at')
                ->where(function ($q) {
                    $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
                })
                ->count();
        }

        return array_merge(parent::share($request), [
            'auth' => [
                'user' => $user ? [
                    'id'       => $user->id,
                    'username' => $user->username,
                    'email'    => $user->email,
                    'name'     => $user->employee
                        ? trim($user->employee->first_name . ' ' . $user->employee->last_name)
                        : $user->username,
                    'employee' => $user->employee?->only('id', 'first_name', 'last_name'),
                    'avatar'   => $user->employee?->profile_image ?? null,
                ] : null,
                'tenant'              => $user?->tenant?->only('id', 'name', 'code', 'timezone', 'status'),
                'roles'               => $roles,
                'permissions'         => $permissions,
                'unread_alerts_count' => $unreadAlertsCount,
            ],

            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error'   => fn () => $request->session()->get('error'),
                'info'    => fn () => $request->session()->get('info'),
                'warning' => fn () => $request->session()->get('warning'),
            ],

            'app' => [
                'name'     => config('app.name'),
                'locale'   => app()->getLocale(),
                'timezone' => config('app.timezone'),
            ],
        ]);
    }
}