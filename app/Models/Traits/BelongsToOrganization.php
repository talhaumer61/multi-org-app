<?php

namespace App\Models\Traits;

use App\Models\Organization;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Session;

trait BelongsToOrganization
{
    /**
     * Boot the trait.
     */
    protected static function bootBelongsToOrganization(): void
    {
        // Apply global scope to filter by current organization
        static::addGlobalScope('organization', function (Builder $builder) {
            if (Session::has('current_organization_id')) {
                $builder->where(
                    'organization_id',
                    Session::get('current_organization_id')
                );
            }
        });

        // Set organization_id before creating the model
        static::creating(function ($model) {
            if (! $model->organization_id && Session::has('current_organization_id')) {
                $model->organization_id = Session::get('current_organization_id');
            }
        });
    }

    /**
     * Get the organization that the model belongs to.
     */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
