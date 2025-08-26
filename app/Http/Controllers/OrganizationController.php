<?php

namespace App\Http\Controllers;

use App\Http\Requests\OrganizationStoreRequest;
use App\Http\Requests\OrganizationUpdateRequest;
use App\Models\Organization;
use App\Services\CurrentOrganizationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Validation\ValidationException; // Ensure this is imported for deduplication logic if any

class OrganizationController extends Controller
{
    protected CurrentOrganizationService $currentOrganizationService;

    public function __construct(CurrentOrganizationService $currentOrganizationService)
    {
        $this->currentOrganizationService = $currentOrganizationService;
        // Removed: $this->middleware('auth'); as it's already in the route group.

        // Authorize all actions using OrganizationPolicy
        $this->authorizeResource(Organization::class, 'organization');
    }

    /**
     * Display a listing of the organizations the user belongs to.
     */
    public function index(): Response
    {
        $organizations = Auth::user()->organizations()->get();

        return Inertia::render('Organizations/Index', [
            'organizations' => $organizations,
            'currentOrganizationId' => $this->currentOrganizationService->getId(),
        ]);
    }

    /**
     * Show the form for creating a new organization.
     */
    public function create(): Response
    {
        return Inertia::render('Organizations/Create');
    }

    /**
     * Store a newly created organization in storage.
     *
     * @param  \App\Http\Requests\OrganizationStoreRequest  $request
     */
    public function store(OrganizationStoreRequest $request): RedirectResponse
    {
        $user = Auth::user();

        $organization = Organization::create([
            'name' => $request->name,
            'slug' => Str::slug($request->name, '-') . '-' . Str::random(5),
            'owner_user_id' => $user->id,
        ]);

        $organization->users()->attach($user->id, ['role' => 'Admin']);
        $user->assignRole('Admin'); // Assign global role

        $this->currentOrganizationService->set($organization);

        return redirect()->route('dashboard')->with('success', 'Organization created successfully!');
    }

    /**
     * Display the specified organization.
     */
    public function show(Organization $organization): Response
    {
        return Inertia::render('Organizations/Show', [
            'organization' => $organization,
            'members' => $organization->users()->withPivot('role')->get(),
        ]);
    }

    /**
     * Show the form for editing the specified organization.
     */
    public function edit(Organization $organization): Response
    {
        return Inertia::render('Organizations/Edit', [
            'organization' => $organization,
        ]);
    }

    /**
     * Update the specified organization in storage.
     *
     * @param  \App\Http\Requests\OrganizationUpdateRequest  $request
     * @param  \App\Models\Organization  $organization
     */
    public function update(OrganizationUpdateRequest $request, Organization $organization): RedirectResponse
    {
        $organization->update($request->validated());

        return redirect()->route('organizations.index')->with('success', 'Organization updated successfully!');
    }

    /**
     * Remove the specified organization from storage.
     *
     * @param  \App\Models\Organization  $organization
     */
    public function destroy(Organization $organization): RedirectResponse
    {
        $organization->delete();

        if ($this->currentOrganizationService->getId() === $organization->id) {
            Session::forget('current_organization_id');
            $this->currentOrganizationService->get();
        }

        return redirect()->route('organizations.index')->with('success', 'Organization deleted successfully!');
    }

    /**
     * Switch the current organization for the authenticated user.
     *
     * @param  \App\Models\Organization  $organization
     */
    public function switch(Organization $organization): RedirectResponse
    {
        $this->authorize('switch', $organization);

        $this->currentOrganizationService->set($organization);

        return redirect()->route('dashboard')->with('success', 'Switched to organization: ' . $organization->name);
    }
}
