<?php

namespace App\Http\Controllers;

use App\Http\Requests\ContactStoreRequest;
use App\Http\Requests\ContactUpdateRequest;
use App\Http\Requests\ContactNoteStoreRequest;
use App\Http\Requests\ContactNoteUpdateRequest;
use App\Http\Requests\ContactMetaStoreRequest;
use App\Models\Contact;
use App\Models\ContactNote;
use App\Models\ContactMeta;
use App\Models\Organization;
use App\Services\CurrentOrganizationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException; // Ensure this is imported

class ContactController extends Controller
{
    protected CurrentOrganizationService $currentOrganizationService;

    public function __construct(CurrentOrganizationService $currentOrganizationService)
    {
        $this->currentOrganizationService = $currentOrganizationService;
        // Removed: $this->middleware('auth'); as it's already in the route group.

        // Authorize all actions using ContactPolicy
        $this->authorizeResource(Contact::class, 'contact');
    }

    /**
     * Display a listing of the contacts for the current organization.
     */
    public function index(Request $request): Response
    {
        $currentOrganizationId = $this->currentOrganizationService->getId();
        if (!$currentOrganizationId) {
            return Inertia::location(route('organizations.index'));
        }

        $search = $request->input('search');

        $contactsQuery = Contact::query()
            ->where('organization_id', $currentOrganizationId);

        if ($search) {
            $contactsQuery->where(function ($query) use ($search) {
                $query->where('first_name', 'like', '%' . $search . '%')
                      ->orWhere('last_name', 'like', '%' . $search . '%')
                      ->orWhere('email', 'like', '%' . $search . '%');
            });
        }

        $contacts = $contactsQuery->paginate(10);

        return Inertia::render('Contacts/Index', [
            'contacts' => $contacts,
            'search' => $search,
            'currentOrganization' => $this->currentOrganizationService->get(),
        ]);
    }

    /**
     * Show the form for creating a new contact.
     */
    public function create(): Response
    {
        if (!$this->currentOrganizationService->has()) {
            return Inertia::location(route('organizations.index'))->with('error', 'Please select an organization first.');
        }
        return Inertia::render('Contacts/Create');
    }

    /**
     * Store a newly created contact in storage.
     *
     * @param  \App\Http\Requests\ContactStoreRequest  $request
     */
    public function store(ContactStoreRequest $request): RedirectResponse
    {
        $user = Auth::user();
        $currentOrganizationId = $this->currentOrganizationService->getId();

        // Deduplication (Follow Exactly)
        if ($request->filled('email')) {
            $existingContact = Contact::where('organization_id', $currentOrganizationId)
                                      ->whereRaw('LOWER(email) = LOWER(?)', [$request->email])
                                      ->first();

            if ($existingContact) {
                Log::info('duplicate_contact_blocked', [
                    'org_id' => $currentOrganizationId,
                    'email' => $request->email,
                    'user_id' => $user->id,
                ]);

                // Set flash data in the session directly
                session()->flash('flash', [
                    'error' => 'Duplicate detected. No new contact was created.',
                    'code' => 'DUPLICATE_EMAIL',
                    'existing_contact_id' => $existingContact->id,
                ]);

                // Throw ValidationException, letting Laravel handle the redirect and old input
                throw ValidationException::withMessages([
                    'email' => 'Duplicate detected. No new contact was created.'
                ])->redirectTo(route('contacts.create'));
            }
        }

        $contact = Contact::create([
            'organization_id' => $currentOrganizationId,
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'email' => $request->email,
            'phone' => $request->phone,
            'created_by' => $user->id,
            'updated_by' => $user->id,
        ]);

        if ($request->hasFile('avatar')) {
            $path = $request->file('avatar')->store('avatars', 'public');
            $contact->update(['avatar_path' => $path]);
        }

        return redirect()->route('contacts.index')->with('success', 'Contact created successfully!');
    }

    /**
     * Display the specified contact.
     */
    public function show(Contact $contact): Response
    {
        $contact->load(['notes.user', 'meta']);

        return Inertia::render('Contacts/Show', [
            'contact' => $contact,
            'canManageNotes' => Auth::user()->can('create notes'),
            'canManageCustomFields' => Auth::user()->can('manage custom fields'),
        ]);
    }

    /**
     * Show the form for editing the specified contact.
     */
    public function edit(Contact $contact): Response
    {
        return Inertia::render('Contacts/Edit', [
            'contact' => $contact,
        ]);
    }

    /**
     * Update the specified contact in storage.
     *
     * @param  \App\Http\Requests\ContactUpdateRequest  $request
     * @param  \App\Models\Contact  $contact
     */
    public function update(ContactUpdateRequest $request, Contact $contact): RedirectResponse
    {
        $user = Auth::user();

        $contact->update([
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'email' => $request->email,
            'phone' => $request->phone,
            'updated_by' => $user->id,
        ]);

        if ($request->hasFile('avatar')) {
            if ($contact->avatar_path) {
                Storage::disk('public')->delete($contact->avatar_path);
            }
            $path = $request->file('avatar')->store('avatars', 'public');
            $contact->update(['avatar_path' => $path]);
        }

        return redirect()->route('contacts.index')->with('success', 'Contact updated successfully!');
    }

    /**
     * Remove the specified contact from storage.
     *
     * @param  \App\Models\Contact  $contact
     */
    public function destroy(Contact $contact): RedirectResponse
    {
        if ($contact->avatar_path) {
            Storage::disk('public')->delete($contact->avatar_path);
        }
        $contact->delete();

        return redirect()->route('contacts.index')->with('success', 'Contact deleted successfully!');
    }

    /**
     * Duplicate the specified contact.
     *
     * @param  \App\Models\Contact  $contact
     */
    public function duplicate(Contact $contact): RedirectResponse
    {
        $this->authorize('duplicate', $contact);

        $user = Auth::user();
        $currentOrganizationId = $this->currentOrganizationService->getId();

        $newContact = $contact->replicate();
        $newContact->organization_id = $currentOrganizationId;
        $newContact->email = null;
        $newContact->created_by = $user->id;
        $newContact->updated_by = $user->id;
        $newContact->save();

        foreach ($contact->notes as $note) {
            $newContact->notes()->create([
                'user_id' => $note->user_id,
                'body' => $note->body,
                'organization_id' => $currentOrganizationId,
            ]);
        }

        foreach ($contact->meta as $meta) {
            $newContact->meta()->create([
                'key' => $meta->key,
                'value' => $meta->value,
                'organization_id' => $currentOrganizationId,
            ]);
        }

        return redirect()->route('contacts.show', $newContact->id)->with('success', 'Contact duplicated successfully! Email was set to null.');
    }

    /**
     * Store a new custom meta field for the specified contact.
     *
     * @param  \App\Http\Requests\ContactMetaStoreRequest  $request
     * @param  \App\Models\Contact  $contact
     */
    public function storeMeta(ContactMetaStoreRequest $request, Contact $contact): RedirectResponse
    {
        $this->authorize('manage custom fields', $contact);

        if ($contact->meta()->count() >= 5) {
            return back()->with('error', 'You can only add up to 5 custom fields per contact.')->withInput();
        }

        $contact->meta()->create([
            'key' => $request->key,
            'value' => $request->value,
        ]);

        return redirect()->route('contacts.show', $contact->id)->with('success', 'Custom field added successfully!');
    }

    /**
     * Remove the specified custom meta field from storage.
     *
     * @param  \App\Models\Contact  $contact
     * @param  \App\Models\ContactMeta  $meta
     */
    public function destroyMeta(Contact $contact, ContactMeta $meta): RedirectResponse
    {
        if ($contact->id !== $meta->contact_id) {
            abort(404);
        }

        $this->authorize('manage custom fields', $contact);

        $meta->delete();

        return redirect()->route('contacts.show', $contact->id)->with('success', 'Custom field deleted successfully!');
    }
}
