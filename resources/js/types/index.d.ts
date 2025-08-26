// resources/js/types/index.d.ts
import { Config, PageProps as InertiaPageProps } from '@inertiajs/core';
import { PageProps as AppPageProps } from './generated';

export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string;
    // Add permission flags here
    can_create_contacts: boolean;
    can_edit_contacts: boolean;
    can_delete_contacts: boolean;
    can_duplicate_contacts: boolean;
    can_view_notes: boolean;
    can_create_notes: boolean;
    can_edit_own_notes: boolean;
    can_delete_own_notes: boolean;
    can_edit_all_notes: boolean;
    can_delete_all_notes: boolean;
    can_manage_custom_fields: boolean;
    can_manage_organizations: boolean;
}

export interface PageProps extends InertiaPageProps, AppPageProps {
    auth: {
        user: User;
    };
    flash: {
        success?: string;
        error?: string;
        code?: string; // For DUPLICATE_EMAIL
        existing_contact_id?: number; // For DUPLICATE_EMAIL
    };
    // Include the shared organization props for the layout
    organizations?: import('./models').Organization[];
    currentOrganizationId?: number | null;
}
