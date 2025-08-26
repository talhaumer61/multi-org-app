// resources/js/types/models.d.ts
// Re-export User and Organization if they are in this file, or ensure they are imported correctly if defined elsewhere.
import { User } from '@/types'; // Assuming base User type is in '@/types'

export interface Organization {
    id: number;
    name: string;
    slug: string;
    owner_user_id: number;
    created_at: string;
    updated_at: string;
    pivot?: { // For the many-to-many relationship with users
        organization_id: number;
        user_id: number;
        role: string;
        created_at: string;
        updated_at: string;
    };
}

export interface Contact {
    id: number;
    organization_id: number;
    first_name: string;
    last_name: string | null;
    email: string | null;
    phone: string | null;
    avatar_path: string | null;
    created_by: number;
    updated_by: number;
    created_at: string;
    updated_at: string;
    // Relationships (optional, based on eager loading)
    organization?: Organization;
    creator?: User;
    updater?: User;
    notes?: ContactNote[];
    meta?: ContactMeta[];
}

export interface ContactNote {
    id: number;
    contact_id: number;
    user_id: number;
    body: string;
    organization_id: number;
    created_at: string;
    updated_at: string;
    user?: User; // Eager loaded user for the note
}

export interface ContactMeta {
    id: number;
    contact_id: number;
    key: string;
    value: string | null;
    organization_id: number;
    created_at: string;
    updated_at: string;
}

// Extend the PageProps to include new flash messages specific to deduplication
declare module '@inertiajs/core' {
    interface PageProps {
        flash: {
            success?: string;
            error?: string;
            code?: string; // For DUPLICATE_EMAIL
            existing_contact_id?: number; // For DUPLICATE_EMAIL
        };
    }
}
