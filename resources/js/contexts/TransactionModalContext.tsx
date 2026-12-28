// resources/js/contexts/TransactionModalContext.tsx
// VERSION: 1.0 - Global transaction modal management

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Template {
    id: number;
    name: string;
    icon: string;
    color: string;
    type: 'income' | 'expense' | 'transfer';
    default_amount: number;
    account: { id: number; name: string };
    category: { id: number; name: string };
    subcategory?: { id: number; name: string };
    to_account?: { id: number; name: string };
    default_note?: string;
    payment_method?: string;
    tags: { id: number; name: string }[];
}

interface TransactionModalContextType {
    isOpen: boolean;
    template: Template | null;
    openModal: (template?: Template | null) => void;
    closeModal: () => void;
}

const TransactionModalContext = createContext<TransactionModalContextType | undefined>(undefined);

export function TransactionModalProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [template, setTemplate] = useState<Template | null>(null);

    const openModal = (templateData?: Template | null) => {
        setTemplate(templateData || null);
        setIsOpen(true);
    };

    const closeModal = () => {
        setIsOpen(false);
        // Clear template after modal closes (with delay for animation)
        setTimeout(() => setTemplate(null), 300);
    };

    return (
        <TransactionModalContext.Provider value={{ isOpen, template, openModal, closeModal }}>
            {children}
        </TransactionModalContext.Provider>
    );
}

export function useTransactionModal() {
    const context = useContext(TransactionModalContext);
    if (context === undefined) {
        throw new Error('useTransactionModal must be used within TransactionModalProvider');
    }
    return context;
}
