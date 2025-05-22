import { useForm } from '@inertiajs/react';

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

interface EditTransactionProps {
    isOpen: boolean;
    onClose: () => void;
    transaction: Transaction;
}

export default function EditTransaction({ isOpen, onClose, transaction }: EditTransactionProps) {
    const { data, setData, put, errors, processing } = useForm({
        name: transaction.name,
        target_amount: transaction.target_amount || '',
        saved_amount: transaction.saved_amount || '',
        target_date: transaction.target_date || '',
        current_date: transaction.current_date || '',
        note: transaction.note || '',
        icon: transaction.icon || '',
        color: transaction.color || '',
        status: transaction.status,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/wallettransactions/${transaction.id}`, {
            onSuccess: () => onClose(),
        });
    };

    if (!isOpen) return null;

    return (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
            <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-xl font-semibold">Edit Transaction</h3>
                <form onSubmit={submit} className="mt-4 space-y-4">
                    <div>
                        <label className="block text-sm font-medium">Name</label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className="mt-1 w-full rounded border p-2"
                        />
                        {errors.name && <div className="text-sm text-red-500">{errors.name}</div>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Target Amount</label>
                        <input
                            type="text"
                            value={data.target_amount}
                            onChange={(e) => setData('target_amount', e.target.value)}
                            className="mt-1 w-full rounded border p-2"
                        />
                        {errors.target_amount && <div className="text-sm text-red-500">{errors.target_amount}</div>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Saved Amount</label>
                        <input
                            type="text"
                            value={data.saved_amount}
                            onChange={(e) => setData('saved_amount', e.target.value)}
                            className="mt-1 w-full rounded border p-2"
                        />
                        {errors.saved_amount && <div className="text-sm text-red-500">{errors.saved_amount}</div>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Target Date</label>
                        <input
                            type="date"
                            value={data.target_date}
                            onChange={(e) => setData('target_date', e.target.value)}
                            className="mt-1 w-full rounded border p-2"
                        />
                        {errors.target_date && <div className="text-sm text-red-500">{errors.target_date}</div>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Current Date</label>
                        <input
                            type="date"
                            value={data.current_date}
                            onChange={(e) => setData('current_date', e.target.value)}
                            className="mt-1 w-full rounded border p-2"
                        />
                        {errors.current_date && <div className="text-sm text-red-500">{errors.current_date}</div>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Note</label>
                        <textarea
                            value={data.note}
                            onChange={(e) => setData('note', e.target.value)}
                            className="mt-1 w-full rounded border p-2"
                        />
                        {errors.note && <div className="text-sm text-red-500">{errors.note}</div>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Icon</label>
                        <input
                            type="text"
                            value={data.icon}
                            onChange={(e) => setData('icon', e.target.value)}
                            className="mt-1 w-full rounded border p-2"
                        />
                        {errors.icon && <div className="text-sm text-red-500">{errors.icon}</div>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Color</label>
                        <input
                            type="color"
                            value={data.color || '#000000'}
                            onChange={(e) => setData('color', e.target.value)}
                            className="mt-1 w-full rounded border p-2"
                        />
                        {errors.color && <div className="text-sm text-red-500">{errors.color}</div>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Status</label>
                        <select
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value as 'active' | 'inactive')}
                            className="mt-1 w-full rounded border p-2"
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                        {errors.status && <div className="text-sm text-red-500">{errors.status}</div>}
                    </div>
                    <div className="flex justify-end space-x-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
                        >
                            {processing ? 'Saving...' : 'Save'}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
