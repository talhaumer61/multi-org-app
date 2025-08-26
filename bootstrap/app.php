<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // -----------------------------------------
        // (A) If you want it to run on ALL web routes:
        // -----------------------------------------
        // $middleware->web(append: [
        //     \App\Http\Middleware\SetCurrentOrganization::class, // runs after the default web stack
        // ]);

        // -----------------------------------------
        // (B) If you want to use it selectively via alias:
        // -----------------------------------------
        $middleware->alias([
            'set.current.organization' => \App\Http\Middleware\SetCurrentOrganization::class,
        ]);

        // Your existing web middleware additions
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })
    ->create();
