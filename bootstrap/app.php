<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Validation\ValidationException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )

    ->withMiddleware(function (Middleware $middleware): void {

        // ── Global web middleware ─────────────────────────
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \App\Http\Middleware\SetLocale::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        // ── Aliases ───────────────────────────────────────
        $middleware->alias([
            'tenant'             => \App\Http\Middleware\EnsureTenantIsSet::class,
            'password.changed'   => \App\Http\Middleware\EnsurePasswordIsChanged::class,
            'role'               => \Spatie\Permission\Middleware\RoleMiddleware::class,
            'permission'         => \Spatie\Permission\Middleware\PermissionMiddleware::class,
            'role_or_permission' => \Spatie\Permission\Middleware\RoleOrPermissionMiddleware::class,
            'verified'           => \Illuminate\Auth\Middleware\EnsureEmailIsVerified::class,
        ]);

        // ── Redirects ─────────────────────────────────────
        $middleware->redirectGuestsTo(fn () => route('login'));
        $middleware->redirectUsersTo(fn () => route('dashboard'));

        // ── Trusted proxies (production) ──────────────────
        $middleware->trustProxies(at: '*');
    })

    ->withExceptions(function (Exceptions $exceptions): void {

        // Inertia-friendly errors
        $exceptions->render(function (ValidationException $e, Request $request) {
            if ($request->inertia()) {
                return back()
                    ->withErrors($e->errors())
                    ->withInput($request->except('password'));
            }
        });

        $exceptions->render(function (AuthenticationException $e, Request $request) {
            if ($request->inertia()) {
                return redirect()->route('login');
            }
        });

        $exceptions->render(function (HttpException $e, Request $request) {
            if ($request->inertia()) {
                $code = $e->getStatusCode();
                return \Inertia\Inertia::render('Errors/Error', [
                    'status' => $code,
                    'message' => $e->getMessage() ?: match ($code) {
                        403 => 'You do not have permission.',
                        404 => 'Page not found.',
                        419 => 'Session expired. Please login again.',
                        429 => 'Too many requests.',
                        500 => 'Server error.',
                        503 => 'Service unavailable.',
                        default => 'Something went wrong.',
                    },
                ])->toResponse($request)->setStatusCode($code);
            }
        });

        // Log errors (production)
        $exceptions->report(function (\Throwable $e) {
            // \Log::error($e);
        });
    })

    ->create();