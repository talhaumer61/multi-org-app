<?php

namespace App\Policies;

use App\Models\Contact; // Required for create method (context)
use App\Models\ContactNote;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class ContactNotePolicy
{
    /**
     * Determine whether the user can create contact notes.
     * Both Admins and Members can create notes.
     */
    public function create(User $user, Contact $contact): bool
    {
        // User must have 'create notes' permission and belong to the contact's organization
        return $user->can('create notes') && $user->organizations->contains($contact->organization_id);
    }

    /**
     * Determine whether the user can update the contact note.
     * Members can edit their own notes, Admins can edit all notes.
     */
    public function update(User $user, ContactNote $note): Response
    {
        // Check if user is the owner AND has permission to edit their own notes
        if ($user->id === $note->user_id && $user->can('edit own notes')) {
            return Response::allow();
        }

        // Check if user is an Admin AND has permission to edit all notes
        if ($user->can('edit all notes') && $user->organizations->contains($note->organization_id)) {
            return Response::allow();
        }

        return Response::deny('You do not have permission to update this note.');
    }

    /**
     * Determine whether the user can delete the contact note.
     * Members can delete their own notes, Admins can delete all notes.
     */
    public function delete(User $user, ContactNote $note): Response
    {
        // Check if user is the owner AND has permission to delete their own notes
        if ($user->id === $note->user_id && $user->can('delete own notes')) {
            return Response::allow();
        }

        // Check if user is an Admin AND has permission to delete all notes
        if ($user->can('delete all notes') && $user->organizations->contains($note->organization_id)) {
            return Response::allow();
        }

        return Response::deny('You do not have permission to delete this note.');
    }
}
