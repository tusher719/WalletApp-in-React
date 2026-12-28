// resources/js/components/GlobalTransactionModal.tsx
// VERSION: 2.0 - Uses globalTransactionData from shared props

import React, { Suspense, lazy } from 'react';
import { usePage } from '@inertiajs/react';
import { useTransactionModal } from '@/contexts/TransactionModalContext';

const CreateModal = lazy(() => import('@/pages/wallets/Records/components/Modals/CreateModal'));

export default function GlobalTransactionModal() {
    const { isOpen, template, closeModal } = useTransactionModal();

    // ✅ Get data from shared global props
    const { globalTransactionData } = usePage().props as unknown as { globalTransactionData?: React.ComponentProps<typeof CreateModal> };

    // Don't render if user not logged in or data missing
    if (!globalTransactionData) {
        return null;
    }

    const { accounts, categories, tags, templates, noteSuggestions } = globalTransactionData;

    // Safety check
    if (!accounts || !categories || !tags) {
        return null;
    }

    return (
        <Suspense fallback={null}>
            {isOpen && (
                <CreateModal
                    isOpen={isOpen}
                    onClose={closeModal}
                    accounts={accounts}
                    categories={categories}
                    tags={tags}
                    templates={templates || []}
                    noteSuggestions={noteSuggestions || []}
                    selectedTemplate={template}
                />
            )}
        </Suspense>
    );
}
