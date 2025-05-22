// resources/js/Pages/Wallets/Transactions/TableTransaction.tsx
import { Inertia } from '@inertiajs/inertia';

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
            Inertia.delete(route('wallettransactions.destroy', id), {
                onSuccess: (page: any) => {
                    setTransactions(page.props.transactions);
                },
                onError: (errors) => {
                    console.error('Delete errors:', errors);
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

                        {/* <table className="text-surface min-w-full table-auto text-left text-sm font-light dark:bg-gray-800 dark:text-white">
                            <thead className="border-b-2 border-gray-300/80 bg-gray-100 font-medium dark:border-l-blue-300 dark:bg-gray-700">
                                <tr>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">
                                        <input
                                            type="checkbox"
                                            checked={selectedTransactions.length === transactions.length && transactions.length > 0}
                                            onChange={handleSelectAll}
                                        />
                                    </th>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">#</th>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">Name</th>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">Target Amount</th>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">Saved Amount</th>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">Target Date</th>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">Current Date</th>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">Note</th>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">Status</th>
                                    <th className="border-gray-300/20 px-4 py-2">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((transaction, index) => (
                                    <tr key={transaction.id} className="hover:bg-gray-50/10 dark:hover:bg-gray-100/20">
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">
                                            <input
                                                type="checkbox"
                                                checked={selectedTransactions.includes(transaction.id)}
                                                onChange={() => handleCheckboxChange(transaction.id)}
                                            />
                                        </td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">{index + 1}</td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">{transaction.name}</td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">{transaction.target_amount || 'N/A'}</td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">{transaction.saved_amount || 'N/A'}</td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">{transaction.target_date || 'N/A'}</td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">{transaction.current_date || 'N/A'}</td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">{transaction.note || 'N/A'}</td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">{transaction.status}</td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">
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
                                                onClick={() => handleMarkDeleted(transaction.id)}
                                                className="mr-2 rounded bg-orange-500 px-2 py-1 text-white hover:bg-orange-600"
                                            >
                                                Mark Deleted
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
                        </table> */}

<br />





<div className="relative overflow-x-auto shadow-md sm:rounded-lg">
    <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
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
                    Target Date
                </th>
                <th scope="col" className="px-6 py-3">
                    Current Date
                </th>
                <th scope="col" className="px-6 py-3">
                    Note
                </th>
                <th scope="col" className="px-6 py-3">
                    Status
                </th>
                <th scope="col" className="px-6 py-3">
                    Action
                    <span className="sr-only">Edit</span>
                </th>
            </tr>
        </thead>
        <tbody>
            {transactions.map((transaction, index) => (
                <tr key={transaction.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600">
                    <td className="border-b-2 border-gray-300/20 px-4 py-2">
                                            <input
                                                type="checkbox"
                                                checked={selectedTransactions.includes(transaction.id)}
                                                onChange={() => handleCheckboxChange(transaction.id)}
                                            />
                                        </td>
                    <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                        {index + 1}
                    </th>
                    <td className="px-6 py-4">
                        {transaction.name}
                    </td>
                    <td className="px-6 py-4">
                        {transaction.target_amount || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                        {transaction.saved_amount || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                        {transaction.saved_amount && transaction.target_amount ? (
                            <div className="w-full bg-gray-200 rounded-full dark:bg-gray-700">
                                <div
                                    className="bg-blue-600 text-xs font-light text-blue-100 text-center p-0.5 leading-none rounded-full"
                                    style={{
                                        width: (() => {
                                            const saved = parseFloat(transaction.saved_amount || '0');
                                            const target = parseFloat(transaction.target_amount || '0');
                                            if (isNaN(saved) || isNaN(target) || target === 0) return '0%';
                                            return `${Math.min((saved / target) * 100, 100)}%`;
                                        })(),
                                    }}
                                >{(() => {
                                    const saved = parseFloat(transaction.saved_amount || '0');
                                    const target = parseFloat(transaction.target_amount || '0');
                                    if (isNaN(saved) || isNaN(target) || target === 0) return '0%';
                                    return `${Math.min((saved / target) * 100, 100).toFixed(2)}%`;
                                })()}</div>
                            </div>
                        ) : (
                            'N/A'
                        )}

                    </td>
                    <td className="px-6 py-4">
                        {transaction.target_date || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                        {transaction.current_date || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                        {transaction.note || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                        {transaction.status}
                    </td>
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
                                                onClick={() => handleMarkDeleted(transaction.id)}
                                                className="mr-2 rounded bg-orange-500 px-2 py-1 text-white hover:bg-orange-600"
                                            >
                                                Mark Deleted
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
