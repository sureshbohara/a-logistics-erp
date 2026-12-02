<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTenantIsSet
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return redirect()->route('login');
        }

        if (!$user->tenant_id) {
            abort(403, 'Tenant not assigned to your account.');
        }

        if (!$user->tenant || $user->tenant->status !== 'active') {
            abort(403, 'Your tenant account is inactive or suspended. Please contact support.');
        }

        return $next($request);
    }
}