// resources/js/pages/wallets/Account/Sidebar.tsx
// VERSION: 3.0 - Added Archive Toggle
// LAST UPDATED: 2025-01-16

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DollarSign, HandCoins, PiggyBank, Plus, Smartphone, TrendingUp, Wallet, X, Archive } from 'lucide-react';
import { useState } from 'react';
import { useForm, router } from '@inertiajs/react';
import ColorPicker from '@/components/ColorPicker';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

// ✅ Updated account types to match database enum
const accounts = [
    { value: 'cash', label: 'Cash', icon: DollarSign },
    { value: 'bank', label: 'Bank Account', icon: PiggyBank },
    { value: 'card', label: 'Credit/Debit Card', icon: Wallet },
    { value: 'mobile', label: 'Mobile Banking', icon: Smartphone },
    { value: 'investment', label: 'Investment Account', icon: TrendingUp },
    { value: 'other', label: 'Other', icon: Wallet },
];

// ✅ Mobile banking sub-options
const mobileAccounts = [
    { value: 'bKash', label: 'bKash', icon: Smartphone },
    { value: 'Nagad', label: 'Nagad', icon: Smartphone },
    { value: 'Rocket', label: 'Rocket', icon: Smartphone },
];

const valueToIconMap = {
    cash: 'DollarSign',
    bank: 'PiggyBank',
    card: 'Wallet',
    mobile: 'Smartphone',
    investment: 'TrendingUp',
    other: 'Wallet',
    bKash: 'Smartphone',
    Nagad: 'Smartphone',
    Rocket: 'Smartphone',
};

export default function Sidebar({ showArchived }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showMobileOptions, setShowMobileOptions] = useState(false);

    const { data, setData, post, processing, errors, reset, transform } = useForm({
        name: '',
        color: '#ab47bc',
        account_type: '',
        amount: '',
        currency: 'BDT',
        icon: '',
        status: 'active',
    });

    const handleAccountTypeChange = (value) => {
        setData('account_type', value);
        setShowMobileOptions(value === 'mobile');

        // Set default icon based on account type
        if (value !== 'mobile') {
            setData('icon', valueToIconMap[value] || 'Wallet');
        }
    };

    const handleMobileAccountSelect = (value) => {
        setData('name', value); // Auto-fill name with mobile provider
        setData('icon', valueToIconMap[value]);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        transform((currentData) => ({
            ...currentData,
            icon: currentData.icon || valueToIconMap[currentData.account_type] || 'Wallet',
        }));

        post(route('account.store'), {
            onSuccess: () => {
                setIsModalOpen(false);
                setShowMobileOptions(false);
                reset();
            },
            onError: (errors) => {
                console.error('Validation errors:', errors);
            }
        });
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setShowMobileOptions(false);
        reset();
    };

    const handleToggleArchive = () => {
        router.get(route('account.index'), {
            show_archived: !showArchived,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <>
            <div className="h-auto space-y-3 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 p-4 shadow-sm">
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-green-600 to-green-700 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:shadow-green-500/30"
                >
                    <div className="relative flex items-center justify-center gap-2">
                        <Plus className="h-5 w-5" />
                        <span>New Account</span>
                    </div>
                </button>

                {/* Archive Toggle Button */}
                <button
                    onClick={handleToggleArchive}
                    className={`group relative w-full overflow-hidden rounded-xl px-5 py-3 text-sm font-semibold shadow-sm transition-all ${
                        showArchived
                            ? 'bg-gradient-to-r from-purple-600 to-indigo-700 text-white hover:shadow-purple-500/30'
                            : 'border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                >
                    <div className="relative flex items-center justify-center gap-2">
                        <Archive className="h-5 w-5" />
                        <span>{showArchived ? 'Hide Archive' : 'Show Archive'}</span>
                    </div>
                </button>
            </div>

            {/* Modern Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="relative w-full max-w-md animate-slideUp">
                        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-2xl overflow-hidden">
                            {/* Header */}
                            <div className="relative overflow-hidden border-b border-gray-200 dark:border-gray-800 p-5">
                                <div className="relative flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="rounded-xl bg-gradient-to-br from-green-500 to-green-600 p-2.5 shadow-md">
                                            <Wallet className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Add Account</h3>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Create a new financial account</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleCloseModal}
                                        className="rounded-lg p-2 text-gray-400 transition-all hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-white"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit} className="space-y-4 p-5">
                                {/* Account Type */}
                                <div>
                                    <Label htmlFor="account_type" className="text-xs text-gray-700 dark:text-gray-300">
                                        Account Type <span className="text-red-500">*</span>
                                    </Label>
                                    <Select value={data.account_type} onValueChange={handleAccountTypeChange}>
                                        <SelectTrigger className="mt-1 h-10 border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                                            <SelectValue placeholder="Select account type" />
                                        </SelectTrigger>
                                        <SelectContent className="border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                                            {accounts.map((account) => {
                                                const Icon = account.icon;
                                                return (
                                                    <SelectItem key={account.value} value={account.value} className="text-gray-900 dark:text-white">
                                                        <div className="flex items-center gap-2">
                                                            <Icon className="h-4 w-4" />
                                                            {account.label}
                                                        </div>
                                                    </SelectItem>
                                                );
                                            })}
                                        </SelectContent>
                                    </Select>
                                    {errors.account_type && <span className="text-xs text-red-500">{errors.account_type}</span>}
                                </div>

                                {/* Mobile Banking Options */}
                                {showMobileOptions && (
                                    <div>
                                        <Label className="text-xs text-gray-700 dark:text-gray-300">
                                            Select Provider <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="mt-2 grid grid-cols-3 gap-2">
                                            {mobileAccounts.map((mobile) => {
                                                const Icon = mobile.icon;
                                                return (
                                                    <button
                                                        key={mobile.value}
                                                        type="button"
                                                        onClick={() => handleMobileAccountSelect(mobile.value)}
                                                        className={`flex flex-col items-center gap-2 rounded-lg border p-3 transition-all ${
                                                            data.name === mobile.value
                                                                ? 'border-green-500 bg-green-500/10 text-green-700 dark:text-green-400 font-semibold'
                                                                : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:border-gray-300'
                                                        }`}
                                                    >
                                                        <Icon className="h-5 w-5" />
                                                        <span className="text-xs">{mobile.label}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Name */}
                                <div>
                                    <Label htmlFor="name" className="text-xs text-gray-700 dark:text-gray-300">
                                        Account Name <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="mt-1 h-10 border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-400"
                                        placeholder="e.g., Personal Savings"
                                        required
                                    />
                                    {errors.name && <span className="text-xs text-red-500">{errors.name}</span>}
                                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Must be unique in your account</p>
                                </div>

                                {/* Color Picker */}
                                <div>
                                    <ColorPicker
                                        label="Account Color"
                                        value={data.color}
                                        onChange={(color) => setData('color', color)}
                                        recentColors={[]}
                                    />
                                    {errors.color && <span className="text-xs text-red-500">{errors.color}</span>}
                                </div>

                                {/* Amount & Currency */}
                                <div className="grid grid-cols-3 gap-3">
                                    <div className="col-span-2">
                                        <Label htmlFor="amount" className="text-xs text-gray-700 dark:text-gray-300">
                                            Initial Amount <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="amount"
                                            type="number"
                                            step="0.01"
                                            value={data.amount}
                                            onChange={(e) => setData('amount', e.target.value)}
                                            className="mt-1 h-10 border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                                            placeholder="0.00"
                                            required
                                        />
                                        {errors.amount && <span className="text-xs text-red-500">{errors.amount}</span>}
                                    </div>
                                    <div>
                                        <Label htmlFor="currency" className="text-xs text-gray-700 dark:text-gray-300">
                                            Currency
                                        </Label>
                                        <Select value={data.currency} onValueChange={(value) => setData('currency', value)}>
                                            <SelectTrigger className="mt-1 h-10 border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                                                <SelectItem value="BDT" className="text-gray-900 dark:text-white">BDT</SelectItem>
                                                <SelectItem value="USD" className="text-gray-900 dark:text-white">USD</SelectItem>
                                                <SelectItem value="EUR" className="text-gray-900 dark:text-white">EUR</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Status Toggle */}
                                <div className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-3">
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white">Account Status</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            {data.status === 'active' ? 'Active and ready to use' : 'Inactive, not visible'}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setData('status', data.status === 'active' ? 'inactive' : 'active')}
                                        className={`relative h-7 w-12 rounded-full transition-all ${
                                            data.status === 'active' ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                                        }`}
                                    >
                                        <div
                                            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-md transition-transform ${
                                                data.status === 'active' ? 'translate-x-6' : 'translate-x-1'
                                            }`}
                                        />
                                    </button>
                                </div>

                                {/* Submit Button */}
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-gradient-to-r from-green-600 to-green-700 py-6 text-sm font-semibold shadow-lg hover:from-green-700 hover:to-green-800 disabled:opacity-50 text-white"
                                >
                                    {processing ? (
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                            Creating...
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center gap-2">
                                            <Plus className="h-4 w-4" />
                                            Create Account
                                        </div>
                                    )}
                                </Button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
