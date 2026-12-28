import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Wallets',
        href: '/wallets',
    },
];

export default function Wallets() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Wallets" />
            <h1>Hello World</h1>
        </AppLayout>
    );
}
