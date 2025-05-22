// resources/js/Pages/Wallets/Transactions/ShowTransaction.tsx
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

interface ShowTransactionProps {
    isOpen: boolean;
    onClose: () => void;
    transaction: Transaction;
}

export default function ShowTransaction({ isOpen, onClose, transaction }: ShowTransactionProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">Transaction Details</h2>
                <div className="space-y-2">
                    <p><strong>User:</strong> {transaction.user.name}</p>
                    <p><strong>Name:</strong> {transaction.name}</p>
                    <p><strong>Target Amount:</strong> {transaction.target_amount || 'N/A'}</p>
                    <p><strong>Saved Amount:</strong> {transaction.saved_amount || 'N/A'}</p>
                    <p><strong>Target Date:</strong> {transaction.target_date || 'N/A'}</p>
                    <p><strong>Current Date:</strong> {transaction.current_date || 'N/A'}</p>
                    <p><strong>Note:</strong> {transaction.note || 'N/A'}</p>
                    <p><strong>Icon:</strong> {transaction.icon || 'N/A'}</p>
                    <p><strong>Color:</strong> {transaction.color || 'N/A'}</p>
                    <p><strong>Status:</strong> {transaction.status}</p>
                    <p><strong>Deleted At:</strong> {transaction.deleted_at || 'Not Deleted'}</p>
                </div>
                <div className="flex justify-end mt-4">
                    <button
                        onClick={onClose}
                        className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
