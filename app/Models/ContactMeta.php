<?php

namespace App\Models;

use App\Models\Traits\BelongsToOrganization; // Import the trait
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContactMeta extends Model
{
    use HasFactory, BelongsToOrganization; // Use the trait here

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'contact_id',
        'key',
        'value',
        'organization_id', // Make sure to add this to fillable
    ];

    /**
     * Get the contact that the meta data belongs to.
     */
    public function contact(): BelongsTo
    {
        return $this->belongsTo(Contact::class);
    }
}
