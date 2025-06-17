// resources/js/Pages/Wallets/Transactions/Index.tsx
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Button } from "flowbite-react";
import { useState } from 'react';
import CreateTransaction from './CreateTransaction';
import EditTransaction from './EditTransaction';
import ShowTransaction from './ShowTransaction';
import TableTransaction from './TableTransaction';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Transactions', href: '/wallettransactions' },
];

interface Color {
    id: number;
    color_name?: string;
    color_code: string;
    color_slug?: string;
    user: { id: number; name: string };
}
interface Transaction {
    id: number;
    name: string;
    icon?: string;
    color?: string;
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

interface IndexProps {
    transactions: Transaction[];
    colors: Color[];
}

export default function Index({ transactions }: IndexProps) {
    const [transactionsState, setTransactionsState] = useState(transactions);
    const [modal, setModal] = useState<{
        isOpen: boolean;
        type: 'create' | 'show' | 'edit' | '';
        transaction?: Transaction | null;
    }>({
        isOpen: false,
        type: '',
        transaction: null,
    });
    const [selectedTransactions, setSelectedTransactions] = useState<number[]>([]);

    const { post, processing } = useForm();

    const handleBulkDelete = () => {
        if (selectedTransactions.length === 0) {
            alert('Please select at least one transaction to delete.');
            return;
        }
        if (confirm(`Are you sure you want to permanently delete ${selectedTransactions.length} transaction(s)?`)) {
            post(route('wallettransactions.bulkDelete'), {
                data: { transactionIds: selectedTransactions },
                onSuccess: (page: any) => {
                    setSelectedTransactions([]);
                    setTransactionsState(page.props.transactions);
                },
                onError: (errors) => {
                    console.error('Bulk delete errors:', errors);
                },
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transactions" />
            <div className="container mt-5 p-4">
                <div className="mb-4 flex justify-between">
                    <h2 className="text-2xl font-bold">Transactions</h2>
                    <div className="space-x-2">
                        <button
                            onClick={() => setModal({ isOpen: true, type: 'create' })}
                            className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
                        >
                            Add Transaction
                        </button>
                        <button
                            onClick={handleBulkDelete}
                            disabled={selectedTransactions.length === 0 || processing}
                            className="rounded bg-red-500 px-4 py-2 text-white hover:bg-red-600 disabled:bg-red-300"
                        >
                            {processing ? 'Deleting...' : 'Delete Selected'}
                        </button>
                    </div>
                </div>

                <TableTransaction
                    transactions={transactionsState}
                    onShow={(transaction) => setModal({ isOpen: true, type: 'show', transaction })}
                    onEdit={(transaction) => setModal({ isOpen: true, type: 'edit', transaction })}
                    onSelect={(transactionIds) => setSelectedTransactions(transactionIds)}
                    selectedTransactions={selectedTransactions}
                    setTransactions={setTransactionsState}
                />



                {modal.type === 'create' && (
                    <CreateTransaction
                        isOpen={modal.isOpen}
                        onClose={() => setModal({ isOpen: false, type: '' })}
                        transactions={transactionsState}
                        setTransactions={setTransactionsState}
                    />
                )}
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
