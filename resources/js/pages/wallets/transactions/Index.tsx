
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Inertia } from '@inertiajs/inertia';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import CreateTransaction from './CreateTransaction';
import EditTransaction from './EditTransaction';
import ShowTransaction from './ShowTransaction';
import TableTransaction from './TableTransaction';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Transaction - Index',
        href: '/transactions',
    },
];

interface Color {
    id: number;
    color_name: string;
}

interface Transaction {
    id: number;
    name: string;
    icon?: string;
    color_id?: number;
    colors?: string;
    status: 'active' | 'inactive';
    user: { id: number; name: string };
    target_amount?: string;
    saved_amount?: string;
    target_date?: string;
    current_date?: string;
    note?: string;
    created_at: string;
    updated_at: string;
    deleted_at?: string | null;
}

interface TransactionProps {
    transactions: Transaction[];
    colors: Color[];
}

export default function Transaction({ transactions, colors }: TransactionProps) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [modal, setModal] = useState({
        isOpen: false,
        type: '' as 'show' | 'edit' | '',
        transaction: null as Transaction | null,
    });
    const [selectedTransactions, setSelectedTransactions] = useState<number[]>([]);
    const [transactionList, setTransactionList] = useState<Transaction[]>(transactions);

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this transaction?')) {
            Inertia.delete(`/transactions/${id}`, {
                onSuccess: () => {
                    setTransactionList(transactionList.filter((t) => t.id !== id));
                },
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transactions" />
            <div className="container mt-5 ml-8">
                <h1 className="text-2xl font-bold mb-4">Transactions</h1>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="rounded-lg bg-blue-700 px-5 py-2.5 text-center text-sm font-medium text-white mb-4"
                >
                    Create Transaction
                </button>

                <TableTransaction
                    transactions={transactionList}
                    setTransactions={setTransactionList}
                    onShow={(transaction) => setModal({ isOpen: true, type: 'show', transaction })}
                    onEdit={(transaction) => setModal({ isOpen: true, type: 'edit', transaction })}
                    onSelect={(transactionIds) => setSelectedTransactions(transactionIds)}
                    selectedTransactions={selectedTransactions}
                />

                <CreateTransaction
                    isOpen={isCreateModalOpen}
                    onClose={() => setIsCreateModalOpen(false)}
                    colors={colors}
                />

                {modal.type === 'show' && modal.transaction && (
                    <ShowTransaction
                        isOpen={modal.isOpen}
                        onClose={() => setModal({ isOpen: false, type: '', transaction: null })}
                        transaction={modal.transaction}
                    />
                )}

                {modal.type === 'edit' && modal.transaction && (
                    <EditTransaction
                        isOpen={modal.isOpen}
                        onClose={() => setModal({ isOpen: false, type: '', transaction: null })}
                        transaction={modal.transaction}
                    />
                )}
            </div>
        </AppLayout>
    );
}
