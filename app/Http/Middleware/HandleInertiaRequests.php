<?php

namespace App\Http\Middleware;

use App\Services\CurrentOrganizationService;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;
use Illuminate\Support\Facades\Auth; // Import Auth facade

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     * @var string
     */
    protected $rootView = 'app';

    protected CurrentOrganizationService $currentOrganizationService;

    public function __construct(CurrentOrganizationService $currentOrganizationService)
    {
        $this->currentOrganizationService = $currentOrganizationService;
    }

    /**
     * Define the props that are shared to all views.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $shared = [
            'auth' => fn () => [
                'user' => $request->user() ? [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    // Add permissions for the current user
                    'can_create_contacts' => Auth::user()?->can('create contacts') ?? false,
                    'can_edit_contacts' => Auth::user()?->can('edit contacts') ?? false,
                    'can_delete_contacts' => Auth::user()?->can('delete contacts') ?? false,
                    'can_duplicate_contacts' => Auth::user()?->can('duplicate contacts') ?? false,
                    'can_view_notes' => Auth::user()?->can('view notes') ?? false,
                    'can_create_notes' => Auth::user()?->can('create notes') ?? false,
                    'can_edit_own_notes' => Auth::user()?->can('edit own notes') ?? false,
                    'can_delete_own_notes' => Auth::user()?->can('delete own notes') ?? false,
                    'can_edit_all_notes' => Auth::user()?->can('edit all notes') ?? false, // For Admins
                    'can_delete_all_notes' => Auth::user()?->can('delete all notes') ?? false, // For Admins
                    'can_manage_custom_fields' => Auth::user()?->can('manage custom fields') ?? false,
                    'can_manage_organizations' => Auth::user()?->can('manage organizations') ?? false,
                ] : null,
            ],
            'ziggy' => fn () => [
                ...(new Ziggy())->toArray(),
                'location' => $request->url(),
            ],
            // Share organizations and current organization ID
            'organizations' => [],
            'currentOrganizationId' => null,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                // Pass specific deduplication flash data
                'code' => fn () => $request->session()->get('flash.code'),
                'existing_contact_id' => fn () => $request->session()->get('flash.existing_contact_id'),
            ],
        ];

        // Only share organization data if user is authenticated
        if ($request->user()) {
            $shared['organizations'] = $request->user()->organizations->map(function ($organization) {
                return [
                    'id' => $organization->id,
                    'name' => $organization->name,
                    'slug' => $organization->slug,
                    'pivot' => $organization->pivot,
                ];
            });
            $shared['currentOrganizationId'] = $this->currentOrganizationService->getId();
        }

        return array_merge(parent::share($request), $shared);
    }
}

