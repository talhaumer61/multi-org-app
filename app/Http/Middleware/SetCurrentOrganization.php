<?php

namespace App\Http\Middleware;

use App\Services\CurrentOrganizationService;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class SetCurrentOrganization
{
    protected CurrentOrganizationService $currentOrganizationService;

    public function __construct(CurrentOrganizationService $currentOrganizationService)
    {
        $this->currentOrganizationService = $currentOrganizationService;
    }

    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (Auth::check() && ! $this->currentOrganizationService->has()) {
            // If user is authenticated but no current organization is set in the service/session,
            // try to set one (will fallback to the first organization or null if none exist).
            $this->currentOrganizationService->get();
        }

        return $next($request);
    }
}
