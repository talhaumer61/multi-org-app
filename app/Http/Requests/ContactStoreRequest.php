<?php

namespace App\Http\Requests;

use App\Services\CurrentOrganizationService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ContactStoreRequest extends FormRequest
{
    protected CurrentOrganizationService $currentOrganizationService;

    public function __construct(CurrentOrganizationService $currentOrganizationService, array $query = [], array $request = [], array $attributes = [], array $cookies = [], array $files = [], array $server = [], $content = null)
    {
        parent::__construct($query, $request, $attributes, $cookies, $files, $server, $content);
        $this->currentOrganizationService = $currentOrganizationService;
    }

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Authorization is handled by the ContactPolicy
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $organizationId = $this->currentOrganizationService->getId();

        return [
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['nullable', 'string', 'max:255'],
            'email' => [
                'nullable',
                'email',
                'max:255',
                // Unique email per organization (case-insensitive)
                // The controller will handle the custom 422 duplicate payload.
                // This rule handles basic database uniqueness.
                Rule::unique('contacts')->where(function ($query) use ($organizationId) {
                    return $query->where('organization_id', $organizationId);
                })->ignore($this->contact ? $this->contact->id : null, 'id')
                ->where(fn ($query) => $query->whereNotNull('email')), // Only unique if email is not null
            ],
            'phone' => ['nullable', 'string', 'max:255'],
            'avatar' => ['nullable', 'image', 'max:2048'], // Max 2MB for avatar
        ];
    }
}
