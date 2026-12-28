import AppearanceOptions from '@/components/AppearanceOptions';
import { useAppearance } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { RotateCcw } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Appearance settings', href: '/settings/appearance' }];

export default function Appearance() {
    const { isDefault, resetDefaults } = useAppearance();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Appearance settings" />
            <SettingsLayout>
                <div className="settings-look">
                    <header>
                        <p>Changes are used right away and saved in this browser.</p>
                        <button type="button" className="settings-button" onClick={resetDefaults} disabled={isDefault}>
                            <RotateCcw aria-hidden="true" />
                            Reset to default
                        </button>
                    </header>
                    <AppearanceOptions />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
