<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use App\Models\User;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create permissions for contacts
        Permission::firstOrCreate(['name' => 'view contacts']);
        Permission::firstOrCreate(['name' => 'create contacts']);
        Permission::firstOrCreate(['name' => 'edit contacts']);
        Permission::firstOrCreate(['name' => 'delete contacts']);
        Permission::firstOrCreate(['name' => 'duplicate contacts']);
        Permission::firstOrCreate(['name' => 'upload avatar']); // Needed for contacts

        // Create permissions for notes (already there, ensure they remain)
        Permission::firstOrCreate(['name' => 'view notes']);
        Permission::firstOrCreate(['name' => 'create notes']);
        Permission::firstOrCreate(['name' => 'edit own notes']);
        Permission::firstOrCreate(['name' => 'delete own notes']);
        Permission::firstOrCreate(['name' => 'edit all notes']);
        Permission::firstOrCreate(['name' => 'delete all notes']);

        // Create permissions for custom fields (already there)
        Permission::firstOrCreate(['name' => 'manage custom fields']);

        // Create permissions for organization management (already there)
        Permission::firstOrCreate(['name' => 'manage organizations']);

        // Create Roles and assign permissions
        $adminRole = Role::firstOrCreate(['name' => 'Admin']);
        $adminRole->givePermissionTo([
            'view contacts',
            'create contacts',
            'edit contacts',
            'delete contacts',
            'duplicate contacts',
            'upload avatar',
            'view notes',
            'create notes',
            'edit own notes',
            'delete own notes',
            'edit all notes', // Admin can edit all notes
            'delete all notes', // Admin can delete all notes
            'manage custom fields',
            'manage organizations',
        ]);

        $memberRole = Role::firstOrCreate(['name' => 'Member']);
        $memberRole->givePermissionTo([
            'view contacts',
            'create notes',
            'view notes',
            'edit own notes', // Members can only edit their own notes
            'delete own notes', // Members can only delete their own notes
        ]);

        // Assign 'Admin' role to the first user, if any exist.
        $user = User::first();
        if ($user) {
            $user->assignRole('Admin');
        }
    }
}
