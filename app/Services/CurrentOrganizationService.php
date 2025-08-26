<?php

namespace App\Services;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;

class CurrentOrganizationService
{
    protected ?Organization $currentOrganization = null;

    /**
     * Get the currently active organization.
     */
    public function get(): ?Organization
    {
        if ($this->currentOrganization) {
            return $this->currentOrganization;
        }

        if (Session::has('current_organization_id')) {
            $organizationId = Session::get('current_organization_id');
            // Ensure the authenticated user actually belongs to this organization
            if (Auth::check()) {
                $user = Auth::user();
                $organization = $user->organizations()->find($organizationId);
                if ($organization) {
                    return $this->currentOrganization = $organization;
                }
            }
            // If the user doesn't belong, clear the session and fallback
            Session::forget('current_organization_id');
        }

        // Fallback: If no organization in session or invalid, try to get the user's first organization
        if (Auth::check()) {
            $user = Auth::user();
            $firstOrganization = $user->organizations()->first();
            if ($firstOrganization) {
                $this->set($firstOrganization);
                return $this->currentOrganization = $firstOrganization;
            }
        }

        return null;
    }

    /**
     * Set the current organization.
     */
    public function set(Organization $organization): void
    {
        Session::put('current_organization_id', $organization->id);
        $this->currentOrganization = $organization;
    }

    /**
     * Check if an organization is currently set.
     */
    public function has(): bool
    {
        return $this->get() !== null;
    }

    /**
     * Get the ID of the current organization.
     */
    public function getId(): ?int
    {
        return $this->get()?->id;
    }
}
