<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable implements MustVerifyEmail
{
    use HasApiTokens, HasFactory, Notifiable, HasRoles;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    /**
     * Get the organizations owned by the user.
     */
    public function ownedOrganizations(): HasMany
    {
        return $this->hasMany(Organization::class, 'owner_user_id');
    }

    /**
     * Get the organizations the user is a member of.
     */
    public function organizations(): BelongsToMany
    {
        return $this->belongsToMany(Organization::class, 'organization_user')
                    ->withPivot('role') // Include the role from the pivot table
                    ->withTimestamps();
    }

    /**
     * Get the notes created by the user.
     */
    public function contactNotes(): HasMany
    {
        return $this->hasMany(ContactNote::class, 'user_id');
    }

     /**
     * Get the contacts created by the user.
     */
    public function createdContacts(): HasMany
    {
        return $this->hasMany(Contact::class, 'created_by');
    }

    /**
     * Get the contacts updated by the user.
     */
    public function updatedContacts(): HasMany
    {
        return $this->hasMany(Contact::class, 'updated_by');
    }

    /**
     * Determine the user's role within a given organization.
     */
    public function getRoleInOrganization(Organization $organization): ?string
    {
        return $this->organizations()
                    ->where('organization_id', $organization->id)
                    ->first()
                    ->pivot
                    ->role ?? null;
    }

    /**
     * Check if the user is an Admin in the given organization.
     */
    public function isAdminInOrganization(Organization $organization): bool
    {
        return $this->getRoleInOrganization($organization) === 'Admin';
    }

    /**
     * Check if the user is a Member in the given organization.
     */
    public function isMemberInOrganization(Organization $organization): bool
    {
        return $this->getRoleInOrganization($organization) === 'Member';
    }
}
