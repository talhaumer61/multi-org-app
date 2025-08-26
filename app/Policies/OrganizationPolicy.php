<?php

namespace App\Policies;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class OrganizationPolicy
{
    /**
     * Determine whether the user can view any organizations.
     * All authenticated users should be able to view the list of organizations
     * to see if they belong to any, or to create a new one.
     */
    public function viewAny(User $user): bool
    {
        // Any authenticated user can view the list of organizations.
        // Specific organization access is handled by the 'view' method.
        return true;
    }

    /**
     * Determine whether the user can view the organization.
     * A user can view an organization if they are a member of it.
     */
    public function view(User $user, Organization $organization): bool
    {
        return $user->organizations->contains($organization);
    }

    /**
     * Determine whether the user can create organizations.
     * For simplicity, any authenticated user can create an organization initially,
     * becoming its Admin.
     */
    public function create(User $user): bool
    {
        return true; // All authenticated users can create an organization.
    }

    /**
     * Determine whether the user can update the organization.
     * Only an Admin of the organization with 'manage organizations' permission can update it.
     */
    public function update(User $user, Organization $organization): Response
    {
        return $user->isAdminInOrganization($organization) && $user->can('manage organizations')
                    ? Response::allow()
                    : Response::deny('You do not have permission to update this organization.');
    }

    /**
     * Determine whether the user can delete the organization.
     * Only an Admin of the organization with 'manage organizations' permission can delete it.
     */
    public function delete(User $user, Organization $organization): Response
    {
        return $user->isAdminInOrganization($organization) && $user->can('manage organizations')
                    ? Response::allow()
                    : Response::deny('You do not have permission to delete this organization.');
    }

    /**
     * Determine whether the user can switch to the organization.
     * A user can switch to an organization if they are a member of it.
     */
    public function switch(User $user, Organization $organization): bool
    {
        return $user->organizations->contains($organization);
    }

    /**
     * Determine whether the user can manage custom fields for the contact.
     * This method is part of the ContactPolicy, but is included here for context.
     */
    public function manageCustomFields(User $user, Organization $organization): Response
    {
        // This policy method is technically for ContactPolicy, but if you need to check
        // organization-level permissions for managing custom fields, you'd apply similar logic.
        // For now, assuming ContactPolicy handles the direct contact-meta interaction.
        return $user->isAdminInOrganization($organization) && $user->can('manage custom fields')
                    ? Response::allow()
                    : Response::deny('You do not have permission to manage custom fields.');
    }
}
