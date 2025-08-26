<?php

namespace App\Http\Controllers;

use App\Http\Requests\ContactNoteStoreRequest; // Will create this next
use App\Http\Requests\ContactNoteUpdateRequest; // Will create this next
use App\Models\Contact;
use App\Models\ContactNote;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ContactNoteController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth');

        // This controller's actions are nested under a contact,
        // so we need to pass the contact to authorizeResource or explicitly authorize.
        // We will explicitly authorize in methods for clarity with nested resources.
    }

    /**
     * Show the form for creating a new contact note.
     */
    public function create(Contact $contact): Response
    {
        $this->authorize('create', [ContactNote::class, $contact]);

        return Inertia::render('Contacts/Notes/Create', [
            'contact' => $contact,
        ]);
    }

    /**
     * Store a newly created contact note in storage.
     */
    public function store(ContactNoteStoreRequest $request, Contact $contact): RedirectResponse
    {
        $this->authorize('create', [ContactNote::class, $contact]);

        $contact->notes()->create([
            'user_id' => Auth::id(),
            'body' => $request->body,
            // organization_id is automatically set by the BelongsToOrganization trait
        ]);

        return redirect()->route('contacts.show', $contact->id)->with('success', 'Note added successfully!');
    }

    /**
     * Show the form for editing the specified contact note.
     */
    public function edit(Contact $contact, ContactNote $note): Response
    {
        $this->authorize('update', $note); // Policy check on the note itself

        return Inertia::render('Contacts/Notes/Edit', [
            'contact' => $contact,
            'note' => $note,
        ]);
    }

    /**
     * Update the specified contact note in storage.
     */
    public function update(ContactNoteUpdateRequest $request, Contact $contact, ContactNote $note): RedirectResponse
    {
        $this->authorize('update', $note);

        $note->update($request->validated());

        return redirect()->route('contacts.show', $contact->id)->with('success', 'Note updated successfully!');
    }

    /**
     * Remove the specified contact note from storage.
     */
    public function destroy(Contact $contact, ContactNote $note): RedirectResponse
    {
        $this->authorize('delete', $note);

        $note->delete();

        return redirect()->route('contacts.show', $contact->id)->with('success', 'Note deleted successfully!');
    }
}
