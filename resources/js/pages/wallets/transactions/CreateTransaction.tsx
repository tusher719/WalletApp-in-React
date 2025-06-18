// resources/js/Pages/Wallets/Transactions/CreateTransaction.tsx
import { useForm } from '@inertiajs/react';

interface color {
    id: number;
    color_name: string;
}

interface CreateTransactionProps {
    isOpen: boolean;
    onClose: () => void;
    colors: color[];
}

export default function CreateTransaction({ isOpen, onClose, colors }: CreateTransactionProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        colors_id: colors[0]?.id || 0,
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

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('transactions.store'), {
            onSuccess: () => onClose(),
        });
    };

    if (!isOpen) return null;

    return (
        <div className="bg-opacity-25 fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
            <div className="relative w-full max-w-md rounded-lg bg-white p-4 shadow dark:bg-gray-700" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Create Transaction</h3>
                <form onSubmit={submit} className="grid grid-cols-1 gap-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="name" className="mb-1 block">
                                Name
                            </label>
                            <input
                                type="text"
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                            />
                            {errors.name && <div className="text-red-500">{errors.name}</div>}
                        </div>

                        <div>
                            <label htmlFor="target_amount" className="mb-1 block">
                                Target Amount
                            </label>
                            <input
                                type="number"
                                id="target_amount"
                                value={data.target_amount}
                                onChange={(e) => setData('target_amount', e.target.value)}
                                className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                            />
                            {errors.target_amount && <div className="text-red-500">{errors.target_amount}</div>}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="saved_amount" className="mb-1 block">
                                Saved Amount
                            </label>
                            <input
                                type="number"
                                id="saved_amount"
                                value={data.saved_amount}
                                onChange={(e) => setData('saved_amount', e.target.value)}
                                className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                            />
                            {errors.saved_amount && <div className="text-red-500">{errors.saved_amount}</div>}
                        </div>

                        <div>
                            <label htmlFor="target_date" className="mb-1 block">
                                Target Date
                            </label>
                            <input
                                type="date"
                                id="target_date"
                                value={data.target_date}
                                onChange={(e) => setData('target_date', e.target.value)}
                                className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                            />
                            {errors.target_date && <div className="text-red-500">{errors.target_date}</div>}
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="current_date" className="mb-1 block">
                                Current Date
                            </label>
                            <input
                                type="date"
                                id="current_date"
                                value={data.current_date}
                                onChange={(e) => setData('current_date', e.target.value)}
                                className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                            />
                            {errors.current_date && <div className="text-red-500">{errors.current_date}</div>}
                        </div>
                        <div>
                            <label htmlFor="note" className="mb-1 block">
                                Note
                            </label>
                            <textarea
                                id="note"
                                value={data.note}
                                onChange={(e) => setData('note', e.target.value)}
                                className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                                rows={3}
                            />
                            {errors.note && <div className="text-red-500">{errors.note}</div>}
                        </div>
                        <div>
                            <label htmlFor="icon" className="mb-1 block">
                                Icon
                            </label>
                            <input
                                type="text"
                                id="icon"
                                value={data.icon}
                                onChange={(e) => setData('icon', e.target.value)}
                                className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                            />
                            {errors.icon && <div className="text-red-500">{errors.icon}</div>}
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="colors_id" className="mb-1 block">
                                Color
                            </label>
                            <select
                                id="colors_id"
                                value={data.colors_id}
                                onChange={(e) => setData('colors_id', parseInt(e.target.value))}
                                className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                            >
                                {colors.map((color) => (
                                    <option key={color.id} value={color.id}>
                                        {color.color_name}
                                    </option>
                                ))}
                            </select>
                            {errors.colors_id && <div className="text-red-500">{errors.colors_id}</div>}
                        </div>
                        <div>
                        <input
                            type="color"
                            value={data.color || '#000000'}
                            onChange={(e) => setData('color', e.target.value)}
                            id="color"
                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                            placeholder=" "
                        />
                        {errors.color && <div className="text-sm text-red-500">{errors.color}</div>}
                        <label
                            htmlFor="color"
                            className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
                        >
                            Color
                        </label>
                    </div>
                    </div>

                    <div>
                        <label htmlFor="status" className="mb-1 block">
                            Status
                        </label>
                        <select
                            id="status"
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value as 'active' | 'inactive')}
                            className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="active" className="text-gray-900">
                                Active
                            </option>
                            <option value="inactive" className="text-gray-900">
                                Inactive
                            </option>
                        </select>
                        {errors.status && <div className="text-red-500">{errors.status}</div>}
                    </div>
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

// import { useForm } from '@inertiajs/react';

// interface Transaction {
//     id: number;
//     name: string;
//     icon?: string;
//     color?: string;
//     status: 'active' | 'inactive';
//     user: { id: number; name: string };
//     target_amount?: string;
//     saved_amount?: string;
//     target_date?: string;
//     current_date?: string;
//     note?: string;
//     created_at: string;
//     updated_at: string;
//     deleted_at?: string | null;
// }

// interface CreateTransactionProps {
//     isOpen: boolean;
//     onClose: () => void;
//     transactions: Transaction[];
//     setTransactions: (transactions: Transaction[]) => void;
// }

// export default function CreateTransaction({ isOpen, onClose, transactions, setTransactions }: CreateTransactionProps) {
//     const { data, setData, post, processing, errors, reset } = useForm({
//         name: '',
//         target_amount: '',
//         saved_amount: '',
//         target_date: '',
//         current_date: '',
//         note: '',
//         icon: '',
//         color: '',
//         status: 'active' as 'active' | 'inactive',
//     });

//     const handleSubmit = (e: React.FormEvent) => {
//         e.preventDefault();
//         post(route('transactions.store'), {
//             onSuccess: (page: any) => {
//                 setTransactions(page.props.transactions);
//                 reset();
//                 onClose();
//             },
//             onError: (errors) => {
//                 console.error('Form submission errors:', errors);
//             },
//         });
//     };

//     if (!isOpen) return null;

//     return (
//         <div className="fixed inset-0 z-50 flex items-center justify-center">
//             <div className="w-full max-w-md rounded-lg bg-white p-6 dark:bg-gray-800">
//                 <h2 className="mb-4 text-xl font-bold">Create Transaction</h2>
//                 <form onSubmit={handleSubmit} className="space-y-4">
//                     {/* <div>
//                         <label className="block text-sm font-medium">Name</label>
//                         <input
//                             type="text"
//                             value={data.name}
//                             onChange={(e) => setData('name', e.target.value)}
//                             className="mt-1 w-full rounded border p-2"
//                         />
//                         {errors.name && <div className="text-sm text-red-500">{errors.name}</div>}
//                     </div> */}
//                     <div className="relative z-0">
//                         <input
//                             type="text"
//                             value={data.name}
//                             onChange={(e) => setData('name', e.target.value)}
//                             id="floating_standard"
//                         />
//                         {errors.name && <div className="text-sm text-red-500">{errors.name}</div>}
//                         <label
//                             htmlFor="floating_standard"
//                             className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
//                         >
//                             Name
//                         </label>
//                     </div>

//                     <div className="relative z-0">
//                         <input
//                             type="number"
//                             value={data.target_amount}
//                             onChange={(e) => setData('target_amount', e.target.value)}
//                             id="target_amount"
//                             className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
//                             placeholder=" "
//                         />
//                         {errors.target_amount && <div className="text-sm text-red-500">{errors.target_amount}</div>}
//                         <label htmlFor='target_amount' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Target Amount</label>
//                     </div>

//                     <div className="relative z-0">
//                         <input
//                             type="number"
//                             value={data.saved_amount}
//                             onChange={(e) => setData('saved_amount', e.target.value)}
//                             id="saved_amount"
//                             className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
//                             placeholder=" "
//                         />
//                         {errors.saved_amount && <div className="text-sm text-red-500">{errors.saved_amount}</div>}
//                         <label htmlFor='saved_amount' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Saved Amount</label>
//                     </div>

//                     <div className="relative z-0">
//                         <input
//                             type="date"
//                             value={data.target_date}
//                             onChange={(e) => setData('target_date', e.target.value)}
//                             id="target_date"
//                             className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
//                             placeholder=" "
//                         />
//                         {errors.target_date && <div className="text-sm text-red-500">{errors.target_date}</div>}
//                         <label htmlFor='target_date' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Target Date</label>
//                     </div>
//                     <div className="relative z-0">
//                         <input
//                             type="date"
//                             value={data.current_date}
//                             onChange={(e) => setData('current_date', e.target.value)}
//                             id="current_date"
//                             className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
//                             placeholder=" "
//                         />
//                         {errors.current_date && <div className="text-sm text-red-500">{errors.current_date}</div>}
//                         <label htmlFor='current_date' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Current Date</label>
//                     </div>
//                     <div className="relative z-0">
//                         <textarea
//                             value={data.note}
//                             onChange={(e) => setData('note', e.target.value)}
//                             id="note"
//                             className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
//                             placeholder=" "
//                         />
//                         {errors.note && <div className="text-sm text-red-500">{errors.note}</div>}
//                         <label htmlFor='note' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Note</label>
//                     </div>

//                     <div className="relative z-0">
//                         <input
//                             type="text"
//                             value={data.icon}
//                             onChange={(e) => setData('icon', e.target.value)}
//                             id="icon"
//                             className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
//                             placeholder=" "
//                         />
//                         {errors.icon && <div className="text-sm text-red-500">{errors.icon}</div>}
//                         <label htmlFor='icon' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Icon</label>
//                     </div>
//                     <div className="relative z-0">
//                         <input
//                             type="color"
//                             value={data.color || '#000000'}
//                             onChange={(e) => setData('color', e.target.value)}
//                             id="color"
//                             className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
//                             placeholder=" "
//                         />
//                         {errors.color && <div className="text-sm text-red-500">{errors.color}</div>}
//                         <label htmlFor='color' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Color</label>
//                     </div>

//                     <div className="relative z-0">
//                         <select
//                             value={data.status}
//                             onChange={(e) => setData('status', e.target.value as 'active' | 'inactive')}
//                             id="status"
//                             className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
//                         >
//                             <option value="active" className='text-gray-900'>Active</option>
//                             <option value="inactive" className='text-gray-900'>Inactive</option>
//                         </select>
//                         {errors.status && <div className="text-sm text-red-500">{errors.status}</div>}
//                         <label htmlFor='status' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Status</label>
//                     </div>

//                     {/* <div className="relative z-0">
//                         <select
//                             value={data.status}
//                             onChange={(e) => setData('status', e.target.value as 'active' | 'inactive')}
//                             id="status"
//                             className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
//                         >
//                             <option value="active" className='text-gray-900'>Active</option>
//                             <option value="inactive" className='text-gray-900'>Inactive</option>
//                         </select>
//                         {errors.status && <div className="text-sm text-red-500">{errors.status}</div>}
//                         <label htmlFor='status' className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500">Status</label>
//                     </div> */}

//                     <div className="flex justify-end space-x-2">
//                         <button type="button" onClick={onClose} className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600">
//                             Cancel
//                         </button>
//                         <button
//                             type="submit"
//                             disabled={processing}
//                             className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:bg-blue-300"
//                         >
//                             {processing ? 'Saving...' : 'Save'}
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// }             className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
//                             placeholder=" "
//
