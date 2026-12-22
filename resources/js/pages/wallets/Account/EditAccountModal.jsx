// resources/js/pages/wallets/Account/EditAccountModal.jsx
// VERSION: 1.0 - Edit account with full form
// LAST UPDATED: 2025-01-16

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DollarSign, HandCoins, PiggyBank, Pencil, Smartphone, TrendingUp, Wallet, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import ColorPicker from '@/components/ColorPicker';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Swal from 'sweetalert2';

const accounts = [
    { value: 'cash', label: 'Cash', icon: DollarSign },
    { value: 'bank', label: 'Bank Account', icon: PiggyBank },
    { value: 'card', label: 'Credit/Debit Card', icon: Wallet },
    { value: 'mobile', label: 'Mobile Banking', icon: Smartphone },
    { value: 'investment', label: 'Investment Account', icon: TrendingUp },
    { value: 'other', label: 'Other', icon: Wallet },
];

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

export default function EditAccountModal({ account, isOpen, onClose }) {
    const [showMobileOptions, setShowMobileOptions] = useState(false);

    const { data, setData, put, processing, errors, reset, transform } = useForm({
        name: '',
        color: '#ab47bc',
        account_type: 'cash',
        amount: '0',
        currency: 'BDT',
        icon: 'Wallet',
        status: 'active',
    });

    // ✅ Load account data when modal opens
    useEffect(() => {
        if (account && isOpen) {
            // Reset form with account data
            const accountData = {
                name: account.name || '',
                color: account.color || '#ab47bc',
                account_type: account.account_type || 'cash',
                amount: String(account.amount) || '0',
                currency: account.currency || 'BDT',
                icon: account.icon || 'Wallet',
                status: account.status || 'active',
            };

            setData(accountData);
            setShowMobileOptions(account.account_type === 'mobile');
        }
    }, [account?.id, isOpen]);

    const handleAccountTypeChange = (value) => {
        setData('account_type', value);
        setShowMobileOptions(value === 'mobile');

        if (value !== 'mobile') {
            setData('icon', valueToIconMap[value] || 'Wallet');
        }
    };

    const handleMobileAccountSelect = (value) => {
        setData('name', value);
        setData('icon', valueToIconMap[value]);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        transform((currentData) => ({
            ...currentData,
            icon: currentData.icon || valueToIconMap[currentData.account_type] || 'Wallet',
        }));

        put(route('account.update', account.slug), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                onClose();
                Swal.fire({
                    icon: 'success',
                    title: 'Updated!',
                    text: 'Account updated successfully',
                    timer: 2000,
                    showConfirmButton: false,
                    toast: true,
                    position: 'top-end',
                });
            },
            onError: (errors) => {
                Swal.fire({
                    icon: 'error',
                    title: 'Failed!',
                    text: Object.values(errors).join(', '),
                    toast: true,
                    position: 'top-end',
                    timer: 3000,
                    showConfirmButton: false,
                });
            }
        });
    };

    const handleCloseModal = () => {
        setShowMobileOptions(false);
        onClose();
    };

    if (!isOpen || !account) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="relative w-full max-w-md animate-slideUp">
                <div className="rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 shadow-2xl">
                    {/* Header */}
                    <div className="relative overflow-hidden border-b border-gray-700 p-5">
                        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-orange-500/10" />
                        <div className="relative flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 p-2 shadow-lg">
                                    <Pencil className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">Edit Account</h3>
                                    <p className="text-xs text-gray-400">Update account details</p>
                                </div>
                            </div>
                            <button
                                onClick={handleCloseModal}
                                className="rounded-lg p-2 text-gray-400 transition-all hover:bg-gray-700 hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4 p-5">
                        {/* Account Type */}
                        <div>
                            <Label htmlFor="account_type" className="text-xs text-gray-300">
                                Account Type <span className="text-red-400">*</span>
                            </Label>
                            <Select
                                value={data.account_type}
                                onValueChange={handleAccountTypeChange}
                                key={`account-type-${data.account_type}`}
                            >
                                <SelectTrigger className="mt-1 h-10 border-gray-700 bg-gray-700/50 text-white">
                                    <SelectValue placeholder="Select account type" />
                                </SelectTrigger>
                                <SelectContent className="border-gray-700 bg-gray-800">
                                    {accounts.map((account) => {
                                        const Icon = account.icon;
                                        return (
                                            <SelectItem key={account.value} value={account.value} className="text-white">
                                                <div className="flex items-center gap-2">
                                                    <Icon className="h-4 w-4" />
                                                    {account.label}
                                                </div>
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                            {errors.account_type && <span className="text-xs text-red-400">{errors.account_type}</span>}
                        </div>

                        {/* Mobile Banking Options */}
                        {showMobileOptions && (
                            <div>
                                <Label className="text-xs text-gray-300">
                                    Select Provider <span className="text-red-400">*</span>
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
                                                        ? 'border-amber-500 bg-amber-500/20 text-white'
                                                        : 'border-gray-700 bg-gray-700/30 text-gray-400 hover:border-gray-600'
                                                }`}
                                            >
                                                <Icon className="h-5 w-5" />
                                                <span className="text-xs font-medium">{mobile.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Name */}
                        <div>
                            <Label htmlFor="name" className="text-xs text-gray-300">
                                Account Name <span className="text-red-400">*</span>
                            </Label>
                            <Input
                                id="name"
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="mt-1 h-10 border-gray-700 bg-gray-700/50 text-white placeholder:text-gray-500"
                                placeholder="e.g., Personal Savings"
                                required
                            />
                            {errors.name && <span className="text-xs text-red-400">{errors.name}</span>}
                        </div>

                        {/* Color Picker */}
                        <div>
                            <ColorPicker
                                label="Account Color"
                                className="bg-gray-700/50"
                                value={data.color}
                                onChange={(color) => setData('color', color)}
                                recentColors={[]}
                            />
                            {errors.color && <span className="text-xs text-red-400">{errors.color}</span>}
                        </div>

                        {/* Amount & Currency */}
                        <div className="grid grid-cols-3 gap-3">
                            <div className="col-span-2">
                                <Label htmlFor="amount" className="text-xs text-gray-300">
                                    Amount <span className="text-red-400">*</span>
                                </Label>
                                <Input
                                    id="amount"
                                    type="number"
                                    step="0.01"
                                    value={data.amount}
                                    onChange={(e) => setData('amount', e.target.value)}
                                    className="mt-1 h-10 border-gray-700 bg-gray-700/50 text-white"
                                    placeholder="0.00"
                                    required
                                />
                                {errors.amount && <span className="text-xs text-red-400">{errors.amount}</span>}
                            </div>
                            <div>
                                <Label htmlFor="currency" className="text-xs text-gray-300">
                                    Currency
                                </Label>
                                <Select value={data.currency} onValueChange={(value) => setData('currency', value)}>
                                    <SelectTrigger className="mt-1 h-10 border-gray-700 bg-gray-700/50 text-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="border-gray-700 bg-gray-800">
                                        <SelectItem value="BDT" className="text-white">BDT</SelectItem>
                                        <SelectItem value="USD" className="text-white">USD</SelectItem>
                                        <SelectItem value="EUR" className="text-white">EUR</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Status Toggle */}
                        <div className="flex items-center justify-between rounded-lg border border-gray-700 bg-gray-700/30 p-3">
                            <div>
                                <p className="text-sm font-semibold text-white">Account Status</p>
                                <p className="text-xs text-gray-400">
                                    {data.status === 'active' ? 'Active and ready to use' : 'Inactive, not visible'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setData('status', data.status === 'active' ? 'inactive' : 'active')}
                                className={`relative h-7 w-12 rounded-full transition-all ${
                                    data.status === 'active' ? 'bg-green-500' : 'bg-gray-600'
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
                            className="w-full bg-gradient-to-r from-amber-600 to-orange-700 py-6 text-sm font-semibold shadow-lg hover:from-amber-700 hover:to-orange-800 disabled:opacity-50"
                        >
                            {processing ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                    Updating...
                                </div>
                            ) : (
                                <div className="flex items-center justify-center gap-2">
                                    <Pencil className="h-4 w-4" />
                                    Update Account
                                </div>
                            )}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}
