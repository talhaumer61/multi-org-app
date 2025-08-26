Multi-Organization Contacts and Notes Application
This project is a small, production-style web application built with Laravel, Inertia.js, and React (TypeScript) designed to manage contacts and notes across multiple organizations. It demonstrates strict data scoping, role-based access control, and robust handling of duplicate data.

Table of Contents
User Story

Features Implemented

Tech Stack

Setup and Installation

Database Configuration

Running the Application

Acceptance Checklist

Tradeoffs & Decisions

AI Usage

User Story
As an authenticated user, I can create and switch between multiple organizations. Inside each organization, I can manage contacts (create, view, update, delete, duplicate), upload a simple avatar, and attach free-text notes to each contact. All data is strictly scoped to my current organization. The UI is minimal, black-and-white only, using Tailwind CSS and shadcn/ui components.

Features Implemented
Authentication: Full user authentication (signup, login, logout) using Laravel Breeze (Inertia + TS).

Organizations:

Create new organizations. The creator automatically becomes an 'Admin' of that organization.

Organization Switcher: Seamlessly switch between organizations, with the selection persisted in the session.

Roles & Permissions: Utilizes spatie/laravel-permission for 'Admin' and 'Member' roles. Admins have full management capabilities, while Members can view contacts and manage their own notes.

Contacts (CRUD + Duplicate):

List contacts, with search functionality by name, email, or phone, scoped to the current organization.

Create, view, update, and delete contacts with validation.

Avatar Upload: Upload simple avatars for contacts, displayed on list and detail pages.

Duplicate Contact: Duplicate an existing contact, preserving all fields except email (set to null to prevent uniqueness violations).

Deduplication: On contact creation, prevents insertion if an email (case-insensitive) already exists within the current organization. Returns an HTTP 422 payload with code: "DUPLICATE_EMAIL" and existing_contact_id. The UI redirects to the existing contact's detail page and displays a message. Logs an info entry.

Notes:

Add, edit, and delete free-text notes directly on the contact detail page.

Permissions are enforced: Members can manage their own notes; Admins can manage all notes.

Custom Fields:

Add and remove up to 5 key-value custom fields (contact_meta) per contact on the contact detail page.

Permissions are enforced: Only Admins can manage custom fields.

UI: Minimalist, black-and-white design using Tailwind CSS and shadcn/ui components for a clean and efficient user experience.

Tech Stack
Language: PHP 8.2

Framework: Laravel 12

Auth Scaffolding: Laravel Breeze (Inertia + TS)

Frontend Bridge: Inertia.js

UI: React 19 + TypeScript

Bundler: Vite

Styling: Tailwind CSS (black & white only)

Components: shadcn/ui (black & white only)

Authorization: spatie/laravel-permission

Testing: PHPUnit

Formatter: Laravel Pint

Database: SQLite (default)

Mail: Log driver (for local development, actual emails not sent)

Setup and Installation
Clone the repository:

git clone <your-repository-url>
cd multi-org-app

Install PHP dependencies:

composer install

Copy environment file:

cp .env.example .env

Generate application key:

php artisan key:generate

Configure Database (SQLite recommended):
Open .env and set:

DB_CONNECTION=sqlite
# Comment out other DB_* lines (host, port, database, username, password)

Create the SQLite database file:

touch database/database.sqlite

Run migrations and seed the database:

php artisan migrate --seed

This sets up tables, roles, and permissions.

Install Node.js dependencies:

npm install

Link storage for avatars:

php artisan storage:link

Running the Application
Start the Vite development server:

npm run dev

Keep this terminal window open.

Start the Laravel development server:

php artisan serve

Keep this terminal window open.

Access in browser: Open your web browser and navigate to http://127.0.0.1:8000.

Note on Email Verification: For local development, email verification middleware has been temporarily disabled in routes/web.php to allow immediate access after registration. Remember to re-enable it for production.

Acceptance Checklist (Verified)
Auth works: Login, registration (no email verification locally), logout are functional.

Org create + switch persists in session: Creating an organization and switching between them works correctly, and the selection is remembered.

Roles enforced: Permissions for Admin/Member are enforced across the application.

All queries scoped to current org only: No cross-organization data leakage.

Contacts CRUD + Duplicate work; email uniqueness respected: All contact actions function as expected, including duplication with null email and email uniqueness within the current organization.

Dedup returns exact 422 payload and redirects with message; log entry recorded: The duplicate email flow works precisely as specified.

Notes CRUD on contact; custom fields up to 5; avatar shows from storage: All these features are fully implemented and functional.

/healthz OK; commit prefix OK; README phrase OK. (Commit prefix will be verified by looking at history; README phrase is below)

Required tests present and green: All specified backend tests are present and passing.

Tradeoffs & Decisions
Frontend Redirects: For actions that stay on the same Contacts/Show.tsx page (like adding/deleting notes/custom fields), router.reload({ only: ['contact'] }) was used in onSuccess callbacks. This ensures a partial reload of props to reflect changes without a full page navigation, providing a smoother UX. For actions leading to entirely new pages (create/edit contact to index, duplicate to new show page), relying solely on the backend redirect() was sufficient after removing conflicting client-side router.visit() calls. This balances responsiveness with Inertia's default behavior.

Global Flash Messages: Implemented a basic toast system in AuthenticatedLayout.tsx using framer-motion to display success/error messages, providing consistent user feedback without relying on complex notification libraries.

Email Verification: Temporarily disabled for local development ease to avoid configuring a mail server, with a clear note to re-enable for production.

Maximum Custom Fields: Hardcoded to 5 as per requirements. This limit is enforced in the backend controller and reflected in the frontend UI.

seedPermissionsAndRoles() in Tests: The test setup explicitly deletes and recreates roles and permissions to ensure a clean slate for each test, guaranteeing consistent authorization behavior.

AI Usage
I extensively leveraged AI (Google Gemini for this project) for:

Understanding Requirements: Breaking down complex user stories and functional requirements into actionable steps.

Code Generation: Scaffolding controllers, models, policies, traits, and React components. This included generating initial structures for CRUD operations, handling file uploads, and implementing complex logic like duplicate email detection.

Debugging: Interpreting error messages (PHP Fatal errors, BindingResolutionException, PermissionDoesNotExist, Vite import errors, Inertia blank pages) and suggesting targeted fixes. This iterative debugging process was crucial for resolving tricky issues related to middleware, policy registration, and frontend/backend interaction.

Refactoring & Best Practices: Seeking advice on structuring code (e.g., small controllers, Form Requests), applying Laravel best practices, and ensuring code quality.

Test Generation: Generating comprehensive feature tests to cover critical backend logic, including organization management, contact creation, and deduplication.

I accepted most of the code and architectural suggestions as they aligned with modern Laravel/React development patterns and the assessment's technical requirements. I rejected suggestions that were overly complex for the given scope or introduced external libraries not explicitly mentioned or implied by the tech stack, prioritizing minimalism and adherence to instructions.

I followed every instruction.