import { FormEvent, useState } from 'react';
import { Inertia } from '@inertiajs/inertia';
import WalletCat from './Index';
import type { WalletCat as WalletCatType, Tag, Color, Transaction } from './Index';
import WalletSubCat from './Index';
import { Button } from '@/components/ui/button';

interface CreateTransactionProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (transaction: Transaction) => void;
    walletCats: WalletCatType[];
    walletSubCats: WalletSubCat[];
    // tags: Tag[];
    colors: Color[];
}

export default function CreateTransaction({ isOpen, onClose, onSuccess, walletCats, walletSubCats, colors }: CreateTransactionProps) {
    const [formData, setFormData] = useState({
        name: '',
        wallet_cat_id: '',
        wallet_sub_cat_id: '',
        color_id: '',
        status: 'active' as 'active' | 'inactive',
        target_amount: '',
        saved_amount: '',
        target_date: '',
        current_date: '',
        note: '',
        // tags: [] as number[],
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        Inertia.post('/transactions/store', formData, {
            onSuccess: (response) => {
                const newTransaction = response.props.transactions.find((t: Transaction) => t.name === formData.name);
                if (newTransaction) onSuccess(newTransaction);
                onClose();
            },
            onError: (errors) => console.error('Validation errors:', errors),
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">Create Transaction</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-gray-700 dark:text-gray-300"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                        <select
                            value={formData.wallet_cat_id}
                            onChange={(e) => setFormData({ ...formData, wallet_cat_id: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-gray-700 dark:text-gray-300"
                            required
                        >
                            <option value="">Select Category</option>
                            {walletCats.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Subcategory</label>
                        <select
                            value={formData.wallet_sub_cat_id}
                            onChange={(e) => setFormData({ ...formData, wallet_sub_cat_id: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-gray-700 dark:text-gray-300"
                            required
                        >
                            <option value="">Select Subcategory</option>
                            {walletSubCats.map((subcat) => (
                                <option key={subcat.id} value={subcat.id}>{subcat.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Color</label>
                        <select
                            value={formData.color_id || ''}
                            onChange={(e) => setFormData({ ...formData, color_id: e.target.value || null })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-gray-700 dark:text-gray-300"
                        >
                            <option value="">Select Color</option>
                            {colors.map((color) => (
                                <option key={color.id} value={color.id}>{color.color_name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                        <select
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-gray-700 dark:text-gray-300"
                            required
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Target Amount</label>
                        <input
                            type="number"
                            value={formData.target_amount}
                            onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-gray-700 dark:text-gray-300"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Saved Amount</label>
                        <input
                            type="number"
                            value={formData.saved_amount}
                            onChange={(e) => setFormData({ ...formData, saved_amount: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-gray-700 dark:text-gray-300"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Target Date</label>
                        <input
                            type="date"
                            value={formData.target_date}
                            onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-gray-700 dark:text-gray-300"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Date</label>
                        <input
                            type="date"
                            value={formData.current_date}
                            onChange={(e) => setFormData({ ...formData, current_date: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-gray-700 dark:text-gray-300"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Note</label>
                        <textarea
                            value={formData.note}
                            onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-gray-700 dark:text-gray-300"
                        />
                    </div>
                    {/* <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tags</label>
                        <select
                            multiple
                            value={formData.tags}
                            onChange={(e) => setFormData({ ...formData, tags: Array.from(e.target.selectedOptions, option => Number(option.value)) })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-gray-700 dark:text-gray-300"
                        >
                            {tags.map((tag) => (
                                <option key={tag.id} value={tag.id}>{tag.name}</option>
                            ))}
                        </select>
                    </div> */}
                    <div className="flex justify-end gap-2">
                        <Button
                            onClick={onClose}
                            variant="outline"
                            className="text-gray-700 dark:text-gray-300"
                        >
                            Cancel
                        </Button>
                        <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">
                            Save
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
