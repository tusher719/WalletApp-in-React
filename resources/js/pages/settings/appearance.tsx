import AppearanceOptions from '@/components/AppearanceOptions';
import HeadingSmall from '@/components/heading-small';
import { useAppearance } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Appearance settings',
        href: '/settings/appearance',
    },
];

export default function Appearance() {
    const { isDefault, resetDefaults } = useAppearance();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Appearance settings" />

            <SettingsLayout>
                <div className="space-y-6">
                    <HeadingSmall title="Appearance" description="Saved in this browser as you change it" />
                    <AppearanceOptions />
                    <button type="button" className="look-reset" onClick={resetDefaults} disabled={isDefault}>
                        Reset to default
                    </button>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
