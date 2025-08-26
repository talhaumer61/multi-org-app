import './bootstrap';
import '../css/app.css';

import React from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';

// Import the XCircle icon for global use, if needed for error messages in forms/InputError
import { XCircle } from 'lucide-react';

// You might need to update the InputError component to use shadcn styling
// This is a common point where Breeze's default styling might clash.
// For example, if InputError expects a specific class for validation text.
// If InputError is a custom component, ensure it's compatible with Tailwind/shadcn.
// For now, assuming InputError is functioning correctly.


const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./Pages/${name}.tsx`, import.meta.glob('./Pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});

