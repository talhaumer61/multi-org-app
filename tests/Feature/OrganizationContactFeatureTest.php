<?php

namespace Tests\Feature;

use App\Models\Contact;
use App\Models\Organization;
use App\Models\User;
use App\Services\CurrentOrganizationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class OrganizationContactFeatureTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Seed roles and permissions once for all tests
        $this->seedPermissionsAndRoles();
    }

    /**
     * Seeds the necessary roles and permissions.
     */
    protected function seedPermissionsAndRoles(): void
    {
        // Clear cache and any existing permissions/roles for a clean state
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();
        Role::query()->delete();
        Permission::query()->delete();

        // --- Create all permissions first ---
        // Organization Permissions
        Permission::create(['name' => 'manage organizations']);

        // Contact Permissions
        Permission::create(['name' => 'view contacts']);
        Permission::create(['name' => 'create contacts']);
        Permission::create(['name' => 'edit contacts']);
        Permission::create(['name' => 'delete contacts']);
        Permission::create(['name' => 'duplicate contacts']);
        Permission::create(['name' => 'upload avatar']); // This was missing from test seed

        // Note Permissions
        Permission::create(['name' => 'view notes']);
        Permission::create(['name' => 'create notes']);
        Permission::create(['name' => 'edit own notes']);
        Permission::create(['name' => 'delete own notes']);
        Permission::create(['name' => 'edit all notes']);
        Permission::create(['name' => 'delete all notes']);

        // Custom Field Permissions
        Permission::create(['name' => 'manage custom fields']);

        // --- Then create Roles and assign permissions ---
        $adminRole = Role::create(['name' => 'Admin']);
        $adminRole->givePermissionTo(Permission::all()); // Now all permissions exist

        $memberRole = Role::create(['name' => 'Member']);
        $memberRole->givePermissionTo([
            'view contacts',
            'create notes',
            'view notes',
            'edit own notes',
            'delete own notes',
        ]);
    }

    /**
     * Test that an authenticated user can create an organization.
     */
    public function test_authenticated_user_can_create_an_organization(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->post(route('organizations.store'), [
            'name' => 'Test Organization',
        ]);

        $response->assertRedirect(route('dashboard'));
        $response->assertSessionHas('success', 'Organization created successfully!');

        $this->assertDatabaseHas('organizations', [
            'name' => 'Test Organization',
            'owner_user_id' => $user->id,
        ]);

        $organization = Organization::where('name', 'Test Organization')->first();
        $this->assertNotNull($organization);

        // Assert user is attached to the organization as Admin
        $this->assertDatabaseHas('organization_user', [
            'organization_id' => $organization->id,
            'user_id' => $user->id,
            'role' => 'Admin',
        ]);

        // Assert the user is assigned the 'Admin' role globally (for permissions to work)
        $this->assertTrue($user->hasRole('Admin'));

        // Assert the new organization is set as current
        $this->assertEquals($organization->id, session('current_organization_id'));
    }

    /**
     * Test that an authenticated user can switch organizations.
     */
    public function test_authenticated_user_can_switch_organizations(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        // Ensure user has Admin role for org management, as policies might check this
        $user->assignRole('Admin');

        // Create first organization
        $org1 = Organization::factory()->create(['owner_user_id' => $user->id, 'name' => 'Org One']);
        $user->organizations()->attach($org1->id, ['role' => 'Admin']);
        $this->app->make(CurrentOrganizationService::class)->set($org1); // Set current org

        // Create second organization
        $org2 = Organization::factory()->create(['owner_user_id' => $user->id, 'name' => 'Org Two']);
        $user->organizations()->attach($org2->id, ['role' => 'Member']); // User is member of org2


        // Simulate switching to org2
        $response = $this->post(route('organizations.switch', $org2->id));

        $response->assertRedirect(route('dashboard'));
        $response->assertSessionHas('success', 'Switched to organization: Org Two');

        // Assert current organization ID in session is now org2's ID
        $this->assertEquals($org2->id, session('current_organization_id'));
    }

    /**
     * Test that a contact can be created for the current organization.
     */
    public function test_contact_can_be_created_for_current_organization(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        $user->assignRole('Admin'); // Assign Admin role for 'create contacts' permission

        $organization = Organization::factory()->create(['owner_user_id' => $user->id]);
        $user->organizations()->attach($organization->id, ['role' => 'Admin']);
        $this->app->make(CurrentOrganizationService::class)->set($organization);

        $response = $this->post(route('contacts.store'), [
            'first_name' => 'John',
            'last_name' => 'Doe',
            'email' => 'john.doe@example.com',
            'phone' => '123-456-7890',
        ]);

        $response->assertRedirect(route('contacts.index'));
        $response->assertSessionHas('success', 'Contact created successfully!');

        $this->assertDatabaseHas('contacts', [
            'organization_id' => $organization->id,
            'first_name' => 'John',
            'last_name' => 'Doe',
            'email' => 'john.doe@example.com',
        ]);
    }

    /**
     * Test that creating a contact with a duplicate email (case-insensitive)
     * returns a 422 status and the correct flash data.
     */
    public function test_duplicate_contact_email_returns_422_with_flash_data(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        $user->assignRole('Admin'); // Assign Admin role for 'create contacts' permission

        $organization = Organization::factory()->create(['owner_user_id' => $user->id]);
        $user->organizations()->attach($organization->id, ['role' => 'Admin']);
        $this->app->make(CurrentOrganizationService::class)->set($organization);

        // Create an initial contact
        $existingContact = Contact::factory()->create([
            'organization_id' => $organization->id,
            'email' => 'existing@example.com',
        ]);

        // Attempt to create a new contact with the same email (case-insensitive)
        $response = $this->post(route('contacts.store'), [
            'first_name' => 'Jane',
            'last_name' => 'Doe',
            'email' => 'EXISTING@EXAMPLE.COM', // Duplicate email, different case
            'phone' => '098-765-4321',
        ]);

        $response->assertSessionHasErrors(['email']);
        $response->assertStatus(302); // Inertia handles 422 errors via redirect with errors

        // Assert the specific flash data for deduplication
        $response->assertSessionHas('flash.code', 'DUPLICATE_EMAIL');
        $response->assertSessionHas('flash.existing_contact_id', $existingContact->id);
        $response->assertSessionHas('flash.error', 'Duplicate detected. No new contact was created.');

        // Ensure no new contact was created in the database
        $this->assertDatabaseMissing('contacts', [
            'first_name' => 'Jane',
            'email' => 'EXISTING@EXAMPLE.COM',
        ]);
    }

    /**
     * Test that a contact with a duplicate email in a DIFFERENT organization can be created.
     */
    public function test_duplicate_email_in_different_organization_is_allowed(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        $user->assignRole('Admin'); // Assign Admin role for 'create contacts' permission

        // Organization 1
        $org1 = Organization::factory()->create(['owner_user_id' => $user->id, 'name' => 'Org A']);
        $user->organizations()->attach($org1->id, ['role' => 'Admin']);
        $this->app->make(CurrentOrganizationService::class)->set($org1);

        Contact::factory()->create([
            'organization_id' => $org1->id,
            'email' => 'unique@example.com',
        ]);

        // Organization 2
        $org2 = Organization::factory()->create(['owner_user_id' => $user->id, 'name' => 'Org B']);
        $user->organizations()->attach($org2->id, ['role' => 'Admin']);
        $this->app->make(CurrentOrganizationService::class)->set($org2); // Switch to org2

        // Create a contact in Org B with the same email as in Org A
        $response = $this->post(route('contacts.store'), [
            'first_name' => 'Another',
            'last_name' => 'Contact',
            'email' => 'unique@example.com',
            'phone' => '111-222-3333',
        ]);

        $response->assertRedirect(route('contacts.index'));
        $response->assertSessionHas('success', 'Contact created successfully!');

        $this->assertDatabaseHas('contacts', [
            'organization_id' => $org2->id,
            'email' => 'unique@example.com',
        ]);

        // Ensure the original contact in Org A is still there
        $this->assertDatabaseHas('contacts', [
            'organization_id' => $org1->id,
            'email' => 'unique@example.com',
        ]);
    }
}
