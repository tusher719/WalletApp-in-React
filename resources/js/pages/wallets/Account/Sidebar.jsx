// resources/js/pages/wallets/Account/Sidebar.tsx
// MODERN UI + ColorPicker Component + Toggle Button

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DollarSign, HandCoins, PiggyBank, Plus, Smartphone, TrendingUp, Wallet, X } from 'lucide-react';
import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import ColorPicker from '@/pages/wallets/subcategory/ColorPicker';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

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
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isActive, setIsActive] = useState(true);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        color: '#ab47bc',
        account_type: '',
        amount: '',
        currency: 'BDT',
        icon: '',
        status: 'active',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const icon = data.account_type ? valueToIconMap[data.account_type] : 'Wallet';
        
        post(route('account.store'), {
            ...data,
            icon,
            status: isActive ? 'active' : 'inactive',
            onSuccess: () => {
                setIsModalOpen(false);
                setIsActive(true);
                reset();
            },
        });
    };

    return (
        <>
            <div className="h-auto rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 p-4 shadow-xl">
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="group relative w-full overflow-hidden rounded-lg bg-gradient-to-r from-green-600 to-green-700 px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-green-500/50"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-green-600 opacity-0 transition-opacity group-hover:opacity-100" />
                    <div className="relative flex items-center justify-center gap-2">
                        <Plus className="h-5 w-5" />
                        <span>New Account</span>
                    </div>
                </button>
            </div>

            {/* Modern Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="relative w-full max-w-md animate-slideUp">
                        <div className="rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 shadow-2xl">
                            {/* Header */}
                            <div className="relative overflow-hidden border-b border-gray-700 p-5">
                                <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-blue-500/10" />
                                <div className="relative flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="rounded-lg bg-gradient-to-br from-green-500 to-green-600 p-2 shadow-lg">
                                            <Wallet className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-white">Add Account</h3>
                                            <p className="text-xs text-gray-400">Create a new financial account</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setIsModalOpen(false)}
                                        className="rounded-lg p-2 text-gray-400 transition-all hover:bg-gray-700 hover:text-white"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit} className="space-y-4 p-5">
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
                                        className="bg-gray-700/50 text-red"
                                        value={data.color}
                                        onChange={(color) => setData('color', color)}
                                        recentColors={[]}
                                    />
                                    {errors.color && <span className="text-xs text-red-400">{errors.color}</span>}
                                </div>

                                {/* Account Type */}
                                <div>
                                    <Label htmlFor="account_type" className="text-xs text-gray-300">
                                        Account Type
                                    </Label>
                                    <Select value={data.account_type} onValueChange={(value) => setData('account_type', value)}>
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

                                {/* Amount & Currency */}
                                <div className="grid grid-cols-3 gap-3">
                                    <div className="col-span-2">
                                        <Label htmlFor="amount" className="text-xs text-gray-300">
                                            Initial Amount <span className="text-red-400">*</span>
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
                                            {isActive ? 'Active and ready to use' : 'Inactive, not visible'}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsActive(!isActive)}
                                        className={`relative h-7 w-12 rounded-full transition-all ${
                                            isActive ? 'bg-green-500' : 'bg-gray-600'
                                        }`}
                                    >
                                        <div
                                            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-md transition-transform ${
                                                isActive ? 'translate-x-6' : 'translate-x-1'
                                            }`}
                                        />
                                    </button>
                                </div>

                                {/* Submit Button */}
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-gradient-to-r from-green-600 to-green-700 py-6 text-sm font-semibold shadow-lg hover:from-green-700 hover:to-green-800 disabled:opacity-50"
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