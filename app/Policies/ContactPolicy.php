<?php

namespace App\Policies;

use App\Models\Contact;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class ContactPolicy
{
    /**
     * Determine whether the user can view any contacts.
     */
    public function viewAny(User $user): bool
    {
        return $user->can('view contacts');
    }

    /**
     * Determine whether the user can view the contact.
     */
    public function view(User $user, Contact $contact): bool
    {
        return $user->can('view contacts') && $user->organizations->contains($contact->organization_id);
    }

    /**
     * Determine whether the user can create contacts.
     */
    public function create(User $user): bool
    {
        return $user->can('create contacts');
    }

    /**
     * Determine whether the user can update the contact.
     */
    public function update(User $user, Contact $contact): Response
    {
        return $user->can('edit contacts') && $user->organizations->contains($contact->organization_id)
                    ? Response::allow()
                    : Response::deny('You do not have permission to update this contact.');
    }

    /**
     * Determine whether the user can delete the contact.
     */
    public function delete(User $user, Contact $contact): Response
    {
        return $user->can('delete contacts') && $user->organizations->contains($contact->organization_id)
                    ? Response::allow()
                    : Response::deny('You do not have permission to delete this contact.');
    }

    /**
     * Determine whether the user can duplicate the contact.
     */
    public function duplicate(User $user, Contact $contact): Response
    {
        return $user->can('duplicate contacts') && $user->organizations->contains($contact->organization_id)
                    ? Response::allow()
                    : Response::deny('You do not have permission to duplicate this contact.');
    }

    /**
     * Determine whether the user can manage custom fields for the contact.
     * Only Admins can manage custom fields.
     */
    public function manageCustomFields(User $user, Contact $contact): Response
    {
        return $user->can('manage custom fields') && $user->organizations->contains($contact->organization_id)
                    ? Response::allow()
                    : Response::deny('You do not have permission to manage custom fields for this contact.');
    }
}
