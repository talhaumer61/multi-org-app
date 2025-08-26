Multi-Organization Contacts and Notes Application: Design Document
This document outlines the architectural and flow design for the Multi-Organization Contacts and Notes Application, ensuring adherence to the specified requirements.

1. Data Models and Relationships
The core data models are structured to support multi-tenancy and the required functionalities.

User: (Default Breeze fields) Authenticated users.

hasMany Organization (as owner)

belongsToMany Organization (via organization_user pivot table)

hasMany Contact (as creator/updater)

hasMany ContactNote

Organization: Represents a multi-tenant workspace.

id, name, slug (unique), owner_user_id, timestamps.

hasMany Contact

belongsToMany User (via organization_user pivot table)

belongsTo User (owner)

OrganizationUser (Pivot Table): Links users to organizations and assigns roles.

organization_id, user_id, role (Admin | Member), timestamps.

Contact: Stores contact information, scoped to an organization.

id, organization_id, first_name, last_name, email (nullable, unique per org, case-insensitive), phone (nullable), avatar_path (nullable), created_by, updated_by, timestamps.

belongsTo Organization

hasMany ContactNote

hasMany ContactMeta

belongsTo User (creator)

belongsTo User (updater)

ContactNote: Free-text notes for a contact.

id, contact_id, user_id, body (text), organization_id, timestamps. (Note: organization_id redundancy is for global scope efficiency.)

belongsTo Contact

belongsTo User (author)

belongsTo Organization

ContactMeta: Key-value pairs for custom fields (up to 5 per contact).

id, contact_id, key, value, organization_id, timestamps. (Note: organization_id redundancy is for global scope efficiency.)

belongsTo Contact

belongsTo Organization

2. Routing and Controllers
Standard RESTful routing with nested resources where appropriate.

routes/web.php:

/healthz: Health check endpoint.

/ : Welcome page.

/dashboard: Redirects to organizations list or contacts list based on CurrentOrganizationService.

/profile: User profile management.

/organizations (Resource): OrganizationController (index, create, store, show, edit, update, destroy).

/organizations/{organization}/switch (POST): OrganizationController@switch.

/contacts (Resource): ContactController (index, create, store, show, edit, update, destroy).

/contacts/{contact}/duplicate (POST): ContactController@duplicate.

/contacts/{contact}/notes (Resource, except index, show): ContactNoteController (create, store, edit, update, destroy).

/contacts/{contact}/meta (POST): ContactController@storeMeta.

/contacts/{contact}/meta/{meta} (DELETE): ContactController@destroyMeta.

auth.php: Laravel Breeze authentication routes.

3. Scoping and Roles (Belongs To Organization Trait & spatie/laravel-permission)
Current Organization Service & Middleware
App\Services\CurrentOrganizationService:

Handles setting and retrieving the current_organization_id from the session.

If no organization is set in the session, it defaults to the user's first organization, or null if the user has no organizations.

App\Http\Middleware\SetCurrentOrganization:

Applied to all authenticated routes (except /organizations/create perhaps).

Injects the CurrentOrganizationService into the request lifecycle, ensuring current_organization_id is always set before controllers execute.

Redirects to /organizations if a user has no organizations.

Belongs To Organization Trait
App\Traits\BelongsToOrganization:

Applied to Contact, ContactNote, and ContactMeta models.

Global Scope: Automatically adds a where('organization_id', $currentOrganizationId) clause to all queries on these models. This ensures no cross-organization data access.

creating Event Listener: Automatically sets the organization_id attribute on model creation using the CurrentOrganizationService.

Roles and Permissions (spatie/laravel-permission)
Roles: Admin, Member.

Permissions:

Organization: manage organizations

Contact: view contacts, create contacts, edit contacts, delete contacts, duplicate contacts, upload avatar, manage custom fields

Note: create notes, view notes, edit own notes, delete own notes, edit all notes, delete all notes

Policies:

OrganizationPolicy: Authorizes viewAny, view, create, update, delete, switch based on user membership and role. viewAny allows all authenticated users.

ContactPolicy: Authorizes viewAny, view, create, update, delete, duplicate, manageCustomFields based on user permissions within the current organization.

ContactNotePolicy: Authorizes create, update, delete based on user permissions (own vs. all notes) and organization scope.

4. Duplicate-Flow Sequence (Followed Exactly)
User attempts to create a new Contact via POST /contacts.

ContactController@store validation:

Checks if email is provided.

Queries Contact table: where('organization_id', current_org_id)->whereRaw('LOWER(email) = LOWER(?)', [input_email])->first().

If duplicate found:

Logs an info entry: duplicate_contact_blocked with org_id, email, user_id.

Sets flash session data: flash = ['error' => 'Duplicate detected...', 'code' => 'DUPLICATE_EMAIL', 'existing_contact_id' => $existingContact->id].

Throws Illuminate\Validation\ValidationException::withMessages(['email' => 'Duplicate detected...'])->redirectTo(route('contacts.create')).

Inertia.js Frontend (Contacts/Create.tsx):

Intercepts the ValidationException and its associated flash data.

An useEffect hook monitors the flash props.

If flash.code === 'DUPLICATE_EMAIL', it performs router.get(route('contacts.show', flash.existing_contact_id)).

This redirects the user to the existing contact's detail page.

The global flash message toast in AuthenticatedLayout displays "Duplicate detected. No new contact was created."

If no duplicate:

Contact is created as normal.

Redirects to contacts.index with a success flash message.

5. UI Outline (shadcn/ui & Tailwind CSS)
The UI adheres to a minimalist, black-and-white aesthetic using shadcn/ui components and Tailwind CSS utilities.

Layout: AuthenticatedLayout provides a consistent header with user dropdown and organization switcher.

Authentication Pages: Standard Breeze-generated login, register, etc., with Tailwind/shadcn styling applied where possible.

Organization Index (Organizations/Index.tsx):

Card layout displaying a table of organizations the user belongs to.

Action buttons for "New Organization", "Switch", "Edit", "Delete".

AlertDialog for delete confirmation.

Organization Create/Edit (Organizations/Create.tsx, Organizations/Edit.tsx):

Simple forms within Card components for organization name.

Contacts List (Contacts/Index.tsx):

Card layout with a search input.

Table displaying contact details (name, email, phone, avatar).

Action buttons per contact: "Edit", "Delete", "Switch to" (if a different organization is selected in the switcher).

Pagination controls.

AlertDialog for delete confirmation.

Contact Create/Edit (Contacts/Create.tsx, Contacts/Edit.tsx):

Forms for contact details, including avatar upload.

Duplicate Detection UI: Handles the redirect and message display on duplicate email.

Contact Detail (Contacts/Show.tsx):

Displays contact avatar, name, email, phone.

Action buttons: "Edit", "Duplicate", "Delete", "Back".

Sections for "Notes" and "Custom Fields".

Notes List: Displays notes with author and timestamp. Buttons to "Add Note", "Edit Note", "Delete Note" (permission-based). AlertDialog for note deletion.

Custom Fields List: Displays key-value pairs. Button to "Add Field" (opens Dialog modal), "Delete Field". AlertDialog for custom field deletion.

Empty States: Clear messages are shown when no organizations, contacts, notes, or custom fields exist.