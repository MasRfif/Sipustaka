import { createInertiaApp } from '@inertiajs/react';
import type { ComponentType } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp({
    resolve: async (name) => {
        const appPages = import.meta.glob<{ default: ComponentType }>(
            './pages/**/*.tsx',
        );
        const modulePages = import.meta.glob<{ default: ComponentType }>(
            '../../Modules/**/resources/js/pages/**/*.tsx',
        );

        const [moduleName, ...pageParts] = name.split('/');
        const pageName = pageParts.join('/');
        const modulePath = Object.keys(modulePages).find((path) =>
            path.endsWith(
                `/Modules/${moduleName}/resources/js/pages/${pageName}.tsx`,
            ),
        );

        if (modulePath) {
            return (await modulePages[modulePath]()).default;
        }

        return (await appPages[`./pages/${name}.tsx`]()).default;
    },
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
