import { Inertia } from '@inertiajs/inertia';

interface color {
    id: number;
    color_name: string;
}

interface Transaction {
    id: number;
    name: string;
    icon?: string;
    // colors: { id: number; color_name: string };
    colors?: color;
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

interface TableTransactionProps {
    transactions: Transaction[];
    onShow: (transaction: Transaction) => void;
    onEdit: (transaction: Transaction) => void;
    onSelect: (transactionIds: number[]) => void;
    selectedTransactions: number[];
    setTransactions: (transactions: Transaction[]) => void;
}

export default function TableTransaction({
    transactions,
    onShow,
    onEdit,
    onSelect,
    selectedTransactions,
    setTransactions,
}: TableTransactionProps) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this transaction?')) {
            Inertia.delete(`/transactions/${id}`, {
                onSuccess: () => {
                    setTransactions(transactions.filter((t) => t.id !== id));
                },
            });
        }
    };

    const handleMarkDeleted = (id: number) => {
        if (confirm('Are you sure you want to mark this transaction as deleted?')) {
            Inertia.post(route('wallettransactions.markDeleted', id), {}, {
                onSuccess: (page: any) => {
                    setTransactions(page.props.transactions);
                },
                onError: (errors) => {
                    console.error('Mark deleted errors:', errors);
                },
            });
        }
    };

    const handleCheckboxChange = (transactionId: number) => {
        const newSelectedTransactions = selectedTransactions.includes(transactionId)
            ? selectedTransactions.filter((id) => id !== transactionId)
            : [...selectedTransactions, transactionId];
        onSelect(newSelectedTransactions);
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            onSelect(transactions.map((transaction) => transaction.id));
        } else {
            onSelect([]);
        }
    };

    return (
        <div className="mt-6 flex flex-col">
            <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
                <div className="inline-block min-w-full py-2 sm:px-6 lg:px-8">
                    <div className="overflow-hidden">
                        <p className="mb-4 inline-block rounded-sm border-l-4 border-indigo-200 border-r-indigo-500 bg-blue-500/50 px-2 py-2 text-blue-600/50 italic dark:bg-green-700/20 dark:text-sky-400/50">
                            Total Transactions: <span>{transactions.length}</span>
                        </p>

                        <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
                            <table className="w-full text-left text-sm text-gray-500 rtl:text-right dark:text-gray-400">
                                <thead className="bg-gray-50 text-xs text-gray-700 uppercase dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th className="border-r-2 border-gray-300/20 px-4 py-2">
                                            <input
                                                type="checkbox"
                                                checked={selectedTransactions.length === transactions.length && transactions.length > 0}
                                                onChange={handleSelectAll}
                                            />
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            #
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            Name
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            Target Amount
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            Saved Amount
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            Progress
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            Note
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            Color Name
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            Action
                                            <span className="sr-only">Edit</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.map((transaction, index) => (
                                        <tr
                                            key={transaction.id}
                                            className="border-b border-gray-200 bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-600"
                                        >
                                            <td className="border-b-2 border-gray-300/20 px-4 py-2">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedTransactions.includes(transaction.id)}
                                                    onChange={() => handleCheckboxChange(transaction.id)}
                                                />
                                            </td>
                                            <th
                                                scope="row"
                                                className="px-6 py-4 font-medium whitespace-nowrap text-gray-900 dark:text-white"
                                            >
                                                {index + 1}
                                            </th>
                                            <td className="px-6 py-4">{transaction.name}</td>
                                            <td className="px-6 py-4">{transaction.target_amount || 'N/A'}</td>
                                            <td className="px-6 py-4">{transaction.saved_amount || 'N/A'}</td>
                                            <td className="px-6 py-4">
                                                {transaction.saved_amount && transaction.target_amount ? (
                                                    <div className="w-full rounded-full bg-gray-200 dark:bg-gray-700">
                                                        <div
                                                            className="p-0.2 rounded-full bg-red-600 text-center text-xs font-light leading-none text-blue-100"
                                                            style={{
                                                                width: (() => {
                                                                    const saved = parseFloat(transaction.saved_amount || '0');
                                                                    const target = parseFloat(transaction.target_amount || '0');
                                                                    if (isNaN(saved) || isNaN(target) || target === 0)
                                                                        return '0%';
                                                                    return `${Math.min((saved / target) * 100, 100)}%`;
                                                                })(),
                                                            }}
                                                        >
                                                            {(() => {
                                                                const saved = parseFloat(transaction.saved_amount || '0');
                                                                const target = parseFloat(transaction.target_amount || '0');
                                                                if (isNaN(saved) || isNaN(target) || target === 0)
                                                                    return '0%';
                                                                return `${Math.min((saved / target) * 100, 100).toFixed(0)}%`;
                                                            })()}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    'N/A'
                                                )}
                                            </td>
                                            {/* <td></td> */}
                                            <td className="px-6 py-4">{transaction.note || 'N/A'}</td>
                                            <td className="px-6 py-4">{transaction.colors_id || 'N/A'}</td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => onShow(transaction)}
                                                    className="mr-2 rounded bg-blue-500 px-2 py-1 text-white hover:bg-blue-600"
                                                >
                                                    View
                                                </button>
                                                <button
                                                    onClick={() => onEdit(transaction)}
                                                    className="mr-2 rounded bg-yellow-500 px-2 py-1 text-white hover:bg-yellow-600"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(transaction.id)}
                                                    className="rounded bg-red-500 px-2 py-1 text-white hover:bg-red-600"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
