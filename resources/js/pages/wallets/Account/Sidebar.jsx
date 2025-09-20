import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DollarSign, HandCoins, PiggyBank, Plus, Smartphone, TrendingUp, Wallet } from 'lucide-react';
import { useState } from 'react';
import { useForm } from '@inertiajs/react';

const accounts = [
    { value: 'General', label: 'General', icon: Wallet },
    { value: 'Cash', label: 'Cash', icon: DollarSign },
    { value: 'Savings', label: 'Savings Account', icon: PiggyBank },
    { value: 'Loan', label: 'Loan', icon: HandCoins },
    { value: 'bKash', label: 'bKash', icon: Smartphone },
    { value: 'Nagad', label: 'Nagad', icon: Smartphone },
    { value: 'Rocket', label: 'Rocket', icon: Smartphone },
    { value: 'Investment', label: 'Investment Account', icon: TrendingUp },
];

// Map value to icon name
const valueToIconMap = {
    General: 'Wallet',
    Cash: 'DollarSign',
    Savings: 'PiggyBank',
    Loan: 'HandCoins',
    bKash: 'Smartphone',
    Nagad: 'Smartphone',
    Rocket: 'Smartphone',
    Investment: 'TrendingUp',
};

export default function Sidebar() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        color: '#ab47bc',
        account_type: '',
        amount: '',
        currency: 'BDT',
        icon: '', // Add icon to form data
    });

    const colors = ['#ab47bc', '#42a5f5', '#ffca28', '#ef5350', '#66bb6a', '#415a77', '#ff85a1', '#3e8914', '#6fffe9', '#b6ccfe'];

    const handleSubmit = (e) => {
        e.preventDefault();
        // Set icon based on account_type before submission
        const icon = data.account_type ? valueToIconMap[data.account_type] : null;
        setData('icon', icon);
        post(route('account.store'), {
            onSuccess: () => {
                document.getElementById('crud-modal').classList.add('hidden');
                setData({ name: '', color: '#ab47bc', account_type: '', amount: '', currency: 'BDT', icon: '' });
            },
            onError: (errors) => {
                console.log('Validation errors:', errors);
            },
        });
    };

    return (
        <div className="h-[750px] rounded bg-gray-600 p-4 sm:col-span-2 md:col-span-2 lg:col-span-1">
            <button
                data-modal-target="crud-modal"
                data-modal-toggle="crud-modal"
                className="flex w-full items-center justify-center rounded-lg bg-green-700 px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-green-800 focus:outline-none dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800"
                type="button"
            >
                <Plus className="h-4 w-4" />
                Account
            </button>

            <div
                id="crud-modal"
                tabIndex="-1"
                aria-hidden="true"
                className="fixed top-0 right-0 left-0 z-50 hidden h-[calc(100%-1rem)] max-h-full w-full items-center justify-center overflow-x-hidden overflow-y-auto md:inset-0"
            >
                <div className="relative max-h-full w-full max-w-md p-4">
                    <div className="relative rounded-lg bg-white shadow-sm dark:bg-gray-700">
                        <div className="flex items-center justify-between rounded-t border-b border-gray-200 p-4 md:p-5 dark:border-gray-600">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add Account</h3>
                            <button
                                type="button"
                                className="ms-auto inline-flex h-8 w-8 items-center justify-center rounded-lg bg-transparent text-sm text-gray-400 hover:bg-gray-200 hover:text-gray-900 dark:hover:bg-gray-600 dark:hover:text-white"
                                data-modal-toggle="crud-modal"
                            >
                                <svg className="h-3 w-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                                    <path
                                        stroke="currentColor"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                                    />
                                </svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-4 md:p-5">
                            <div className="mb-4 grid grid-cols-2 gap-4">
                                <div className="col-span-4">
                                    <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                                        Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-green-600 focus:ring-green-600 dark:border-gray-500 dark:bg-gray-600 dark:text-white dark:placeholder-gray-400 dark:focus:border-green-500 dark:focus:ring-green-500"
                                        placeholder="Account name"
                                        required
                                    />
                                    {errors.name && <span className="text-red-500 text-sm">{errors.name}</span>}
                                </div>

                                <div className="col-span-4 sm:col-span-4">
                                    <label htmlFor="color" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                                        Color
                                    </label>
                                    <div className="relative flex items-center gap-2 border-1 border-gray-300 p-1 rounded-md">
                                        <div
                                            className="h-6 w-6 rounded-full border border-gray-300 dark:border-gray-500"
                                            style={{ backgroundColor: data.color }}
                                            aria-label={`Selected color: ${data.color}`}
                                        />
                                        <input
                                            type="color"
                                            name="color"
                                            id="color"
                                            value={data.color}
                                            onChange={(e) => setData('color', e.target.value)}
                                            className="h-8 w-12 cursor-pointer rounded border-none p-0"
                                            aria-label="Pick a color"
                                        />
                                        <span className="font-semibold">{data.color.toUpperCase()}</span>
                                    </div>
                                    <div className="mt-3 grid grid-cols-5 gap-2">
                                        {colors.map((color) => (
                                            <button
                                                key={color}
                                                type="button"
                                                className={`h-4 w-8 rounded-full border-2 focus:outline-none ${
                                                    data.color === color ? 'border-white ring-2 ring-white ring-offset-2' : 'border-transparent'
                                                }`}
                                                style={{ backgroundColor: color }}
                                                onClick={() => setData('color', color)}
                                                aria-label={`Select color ${color}`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div className="col-span-4 sm:col-span-4">
                                    <label htmlFor="account_type" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                                        Account Type
                                    </label>
                                    <Select value={data.account_type} onValueChange={(value) => setData('account_type', value)}>
                                        <SelectTrigger
                                            id="account_type"
                                            className="block w-full items-center justify-center overflow-hidden rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-green-500 focus:ring-green-500 dark:border-gray-500 dark:bg-gray-600 dark:text-white dark:placeholder-gray-400 dark:focus:border-green-500 dark:focus:ring-green-500"
                                        >
                                            <SelectValue placeholder="Select account type" />
                                        </SelectTrigger>
                                        <SelectContent className="border-gray-500 bg-gray-600 text-white">
                                            {accounts.map((account) => {
                                                const Icon = account.icon;
                                                return (
                                                    <SelectItem key={account.value} value={account.value}>
                                                        <div className="flex items-center">
                                                            <Icon className="mr-2 h-4 w-4" />
                                                            {account.label}
                                                        </div>
                                                    </SelectItem>
                                                );
                                            })}
                                        </SelectContent>
                                    </Select>
                                    {errors.account_type && <span className="text-red-500 text-sm">{errors.account_type}</span>}
                                </div>

                                <div className="col-span-2">
                                    <label htmlFor="amount" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                                        Initial Amount <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        name="amount"
                                        id="amount"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-green-600 focus:ring-green-600 dark:border-gray-500 dark:bg-gray-600 dark:text-white dark:placeholder-gray-400 dark:focus:border-green-500 dark:focus:ring-green-500"
                                        placeholder="Amount"
                                        required
                                    />
                                    {errors.amount && <span className="text-red-500 text-sm">{errors.amount}</span>}
                                </div>
                                <div className="col-span-2 sm:col-span-1">
                                    <label htmlFor="currency" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                                        Currency
                                    </label>
                                    <div className="mt-2 grid grid-cols-1">
                                        <select
                                            id="currency"
                                            name="currency"
                                            value={data.currency}
                                            onChange={(e) => setData('currency', e.target.value)}
                                            className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white/5 py-1.5 pr-8 pl-3 text-base text-white outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus:outline-2 focus:-outline-offset-2 focus:outline-green-500 sm:text-sm/6"
                                        >
                                            <option>BDT</option>
                                        </select>
                                        <svg
                                            viewBox="0 0 16 16"
                                            fill="currentColor"
                                            data-slot="icon"
                                            aria-hidden="true"
                                            className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-400 sm:size-4"
                                        >
                                            <path
                                                d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z"
                                                clipRule="evenodd"
                                                fillRule="evenodd"
                                            />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex w-full items-center justify-center rounded-lg bg-green-700 py-2.5 text-sm font-medium text-white hover:bg-green-800 focus:ring-4 focus:ring-green-300 focus:outline-none dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800"
                            >
                                <Plus className="h-4 w-4" />
                                {processing ? 'Saving...' : 'Create Account'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
