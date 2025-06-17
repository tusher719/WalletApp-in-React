// resources/js/Pages/Wallets/Transactions/CreateTransaction.tsx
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

interface CreateTransactionProps {
    isOpen: boolean;
    onClose: () => void;
    transactions: Transaction[];
    setTransactions: (transactions: Transaction[]) => void;
}

export default function CreateTransaction({ isOpen, onClose, transactions, setTransactions }: CreateTransactionProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        target_amount: '',
        saved_amount: '',
        target_date: '',
        current_date: '',
        note: '',
        icon: '',
        color: '',
        status: 'active' as 'active' | 'inactive',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('transactions.store'), {
            onSuccess: (page: any) => {
                setTransactions(page.props.transactions);
                reset();
                onClose();
            },
            onError: (errors) => {
                console.error('Form submission errors:', errors);
            },
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="w-full max-w-md rounded-lg bg-white p-6 dark:bg-gray-800">
                <h2 className="mb-4 text-xl font-bold">Create Transaction</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* <div>
                        <label className="block text-sm font-medium">Name</label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className="mt-1 w-full rounded border p-2"
                        />
                        {errors.name && <div className="text-sm text-red-500">{errors.name}</div>}
                    </div> */}
                    <div className="relative z-0">
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            id="floating_standard"
                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                            placeholder=" "
                        />
                        {errors.name && <div className="text-sm text-red-500">{errors.name}</div>}
                        <label
                            htmlFor="floating_standard"
                            className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
                        >
                            Name
                        </label>
                    </div>

                    <div className="relative z-0">
                        <input
                            type="number"
                            value={data.target_amount}
                            onChange={(e) => setData('target_amount', e.target.value)}
                            id="target_amount"
                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                            placeholder=" "
                        />
                        {errors.target_amount && <div className="text-sm text-red-500">{errors.target_amount}</div>}
                        <label htmlFor='target_amount' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Target Amount</label>
                    </div>



                    <div className="relative z-0">
                        <input
                            type="number"
                            value={data.saved_amount}
                            onChange={(e) => setData('saved_amount', e.target.value)}
                            id="saved_amount"
                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                            placeholder=" "
                        />
                        {errors.saved_amount && <div className="text-sm text-red-500">{errors.saved_amount}</div>}
                        <label htmlFor='saved_amount' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Saved Amount</label>
                    </div>

                    <div className="relative z-0">
                        <input
                            type="date"
                            value={data.target_date}
                            onChange={(e) => setData('target_date', e.target.value)}
                            id="target_date"
                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                            placeholder=" "
                        />
                        {errors.target_date && <div className="text-sm text-red-500">{errors.target_date}</div>}
                        <label htmlFor='target_date' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Target Date</label>
                    </div>
                    <div className="relative z-0">
                        <input
                            type="date"
                            value={data.current_date}
                            onChange={(e) => setData('current_date', e.target.value)}
                            id="current_date"
                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                            placeholder=" "
                        />
                        {errors.current_date && <div className="text-sm text-red-500">{errors.current_date}</div>}
                        <label htmlFor='current_date' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Current Date</label>
                    </div>
                    <div className="relative z-0">
                        <textarea
                            value={data.note}
                            onChange={(e) => setData('note', e.target.value)}
                            id="note"
                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                            placeholder=" "
                        />
                        {errors.note && <div className="text-sm text-red-500">{errors.note}</div>}
                        <label htmlFor='note' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Note</label>
                    </div>

                    <div className="relative z-0">
                        <input
                            type="text"
                            value={data.icon}
                            onChange={(e) => setData('icon', e.target.value)}
                            id="icon"
                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                            placeholder=" "
                        />
                        {errors.icon && <div className="text-sm text-red-500">{errors.icon}</div>}
                        <label htmlFor='icon' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Icon</label>
                    </div>
                    <div className="relative z-0">
                        <input
                            type="color"
                            value={data.color || '#000000'}
                            onChange={(e) => setData('color', e.target.value)}
                            id="color"
                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                            placeholder=" "
                        />
                        {errors.color && <div className="text-sm text-red-500">{errors.color}</div>}
                        <label htmlFor='color' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Color</label>
                    </div>


                    <div className="relative z-0">
                        <select
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value as 'active' | 'inactive')}
                            id="status"
                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                        >
                            <option value="active" className='text-gray-900'>Active</option>
                            <option value="inactive" className='text-gray-900'>Inactive</option>
                        </select>
                        {errors.status && <div className="text-sm text-red-500">{errors.status}</div>}
                        <label htmlFor='status' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Status</label>
                    </div>


                    {/* <div className="relative z-0">
                        <select
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value as 'active' | 'inactive')}
                            id="status"
                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                        >
                            <option value="active" className='text-gray-900'>Active</option>
                            <option value="inactive" className='text-gray-900'>Inactive</option>
                        </select>
                        {errors.status && <div className="text-sm text-red-500">{errors.status}</div>}
                        <label htmlFor='status' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Status</label>
                    </div> */}


                    <div className="flex justify-end space-x-2">
                        <button type="button" onClick={onClose} className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600">
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:bg-blue-300"
                        >
                            {processing ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
