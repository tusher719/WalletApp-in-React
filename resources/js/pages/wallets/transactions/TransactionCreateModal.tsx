// resources/js/pages/wallets/transactions/TransactionCreateModal.tsx
// VERSION: 4.0 - CRITICAL FIX: Inertia post() syntax corrected
// LAST UPDATED: 2025-01-14
// CHANGES: Fixed Inertia post() - removed data spreading inside post()

import { useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, DollarSign, Sparkles, Target } from 'lucide-react';
import IconPicker from '@/components/IconPicker';
import ColorPicker from '@/components/ColorPicker';

interface Color {
    id: number;
    color_name: string;
    color_code: string;
}

interface TransactionCreateModalProps {
    isOpen: boolean;
    onClose: () => void;
    colors: Color[];
}

export default function TransactionCreateModal({ isOpen, onClose, colors }: TransactionCreateModalProps) {
    const [selectedIconName, setSelectedIconName] = useState('Wallet');
    const [selectedColorCode, setSelectedColorCode] = useState('#6366f1');

    const { data, setData, post, processing, reset, errors } = useForm({
        name: '',
        icon: 'Wallet',
        color_id: '',
        status: 'active' as 'active' | 'inactive',
        target_amount: '',
        saved_amount: '',
        target_date: '',
        current_date: '',
        note: '',
    });

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();

        // ✅ FIXED: Prepare data correctly
        const submitData = {
            name: data.name,
            icon: selectedIconName || 'Wallet',
            color_id: data.color_id || colors[0]?.id.toString(),
            status: data.status,
            target_amount: data.target_amount || null,
            saved_amount: data.saved_amount || null,
            target_date: data.target_date || null,
            current_date: data.current_date || null,
            note: data.note || null,
        };

        // ✅ CRITICAL FIX: Correct Inertia post syntax
        // submitData is 2nd parameter, options is 3rd parameter
        post(route('transactions.store'), submitData, {
            onSuccess: () => {
                reset();
                setSelectedIconName('Wallet');
                setSelectedColorCode('#6366f1');
                onClose();
            },
            onError: (errors) => {
                console.error('Validation errors:', errors);
            },
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent
                className="max-h-[92vh] overflow-y-auto border-neutral-700/50 bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 p-0 text-white sm:max-w-[680px]"
                style={{ zIndex: 50 }}
            >
                {/* Header */}
                <DialogHeader className="relative border-b border-neutral-700/50 px-5 py-3">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg">
                            <Sparkles className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-bold leading-tight">Create New Transaction</DialogTitle>
                            <p className="text-xs text-neutral-400">Set up your savings goal</p>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
                    {/* Basic Info */}
                    <div className="rounded-lg border border-neutral-700/50 bg-neutral-800/30 p-3 backdrop-blur-sm">
                        <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-neutral-300">
                            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                            Basic Information
                        </h3>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            <div className="md:col-span-2">
                                <Label htmlFor="name" className="text-xs text-neutral-300">
                                    Transaction Name *
                                </Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="mt-1 h-9 border-neutral-600 bg-neutral-700/50 text-sm text-white"
                                    placeholder="e.g., New Car Fund"
                                />
                                <InputError message={errors.name} className="mt-1" />
                            </div>

                            <div className="relative">
                                <IconPicker
                                    selectedIcon={selectedIconName}
                                    onSelectIcon={(icon) => {
                                        setSelectedIconName(icon);
                                        setData('icon', icon);
                                    }}
                                />
                                <InputError message={errors.icon} className="mt-1" />
                            </div>

                            <div className="relative">
                                <ColorPicker
                                    value={selectedColorCode}
                                    onChange={(color) => {
                                        setSelectedColorCode(color);
                                        setData("color_id", color);
                                    }}
                                    recentColors={colors.slice(0, 10).map((c) => c.color_code)}
                                />

                                <InputError message={errors.color_id} className="mt-1" />
                            </div>

                            <div className="md:col-span-2">
                                <Label htmlFor="status" className="text-xs text-neutral-300">
                                    Status *
                                </Label>
                                <Select value={data.status} onValueChange={(value) => setData('status', value as any)}>
                                    <SelectTrigger className="mt-1 h-9 border-neutral-600 bg-neutral-700/50 text-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="border-neutral-600 bg-neutral-800">
                                        <SelectItem value="active" className="text-white">
                                            <span className="flex items-center gap-2">
                                                <span className="h-2 w-2 rounded-full bg-green-400" />
                                                Active
                                            </span>
                                        </SelectItem>
                                        <SelectItem value="inactive" className="text-white">
                                            <span className="flex items-center gap-2">
                                                <span className="h-2 w-2 rounded-full bg-red-400" />
                                                Inactive
                                            </span>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.status} className="mt-1" />
                            </div>
                        </div>
                    </div>

                    {/* Financial Details */}
                    <div className="rounded-lg border border-neutral-700/50 bg-neutral-800/30 p-3 ">
                        <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-neutral-300">
                            <DollarSign className="h-3.5 w-3.5 text-green-400" />
                            Financial Details
                        </h3>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            <div>
                                <Label htmlFor="target_amount" className="text-xs text-neutral-300">
                                    <Target className="mb-0.5 inline h-3 w-3 text-red-400" /> Target Amount
                                </Label>
                                <Input
                                    id="target_amount"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={data.target_amount}
                                    onChange={(e) => setData('target_amount', e.target.value)}
                                    className="mt-1 h-9 border-neutral-600 bg-neutral-700/50 text-sm text-white"
                                    placeholder="0.00"
                                />
                                <InputError message={errors.target_amount} className="mt-1" />
                            </div>

                            <div>
                                <Label htmlFor="saved_amount" className="text-xs text-neutral-300">
                                    <Sparkles className="mb-0.5 inline h-3 w-3 text-green-400" /> Saved Amount
                                </Label>
                                <Input
                                    id="saved_amount"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={data.saved_amount}
                                    onChange={(e) => setData('saved_amount', e.target.value)}
                                    className="mt-1 h-9 border-neutral-600 bg-neutral-700/50 text-sm text-white"
                                    placeholder="0.00"
                                />
                                <InputError message={errors.saved_amount} className="mt-1" />
                            </div>

                            <div>
                                <Label htmlFor="target_date" className="text-xs text-neutral-300">
                                    <Calendar className="mb-0.5 inline h-3 w-3 text-blue-400" /> Target Date
                                </Label>
                                <Input
                                    id="target_date"
                                    type="date"
                                    value={data.target_date}
                                    onChange={(e) => setData('target_date', e.target.value)}
                                    className="mt-1 h-9 border-neutral-600 bg-neutral-700/50 text-sm text-white"
                                />
                                <InputError message={errors.target_date} className="mt-1" />
                            </div>

                            <div>
                                <Label htmlFor="current_date" className="text-xs text-neutral-300">
                                    <Calendar className="mb-0.5 inline h-3 w-3 text-purple-400" /> Current Date
                                </Label>
                                <Input
                                    id="current_date"
                                    type="date"
                                    value={data.current_date}
                                    onChange={(e) => setData('current_date', e.target.value)}
                                    className="mt-1 h-9 border-neutral-600 bg-neutral-700/50 text-sm text-white"
                                />
                                <InputError message={errors.current_date} className="mt-1" />
                            </div>
                        </div>
                    </div>

                    {/* Note */}
                    <div className="rounded-lg border border-neutral-700/50 bg-neutral-800/30 p-3">
                        <Label htmlFor="note" className="text-xs text-neutral-300">
                            Additional Notes
                        </Label>
                        <Textarea
                            id="note"
                            value={data.note}
                            onChange={(e) => setData('note', e.target.value)}
                            className="mt-1 min-h-[60px] border-neutral-600 bg-neutral-700/50 text-sm text-white"
                            placeholder="Add any details..."
                            rows={2}
                        />
                        <InputError message={errors.note} className="mt-1" />
                    </div>

                    <DialogFooter className="gap-2 px-0 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="h-9 border-neutral-600 bg-neutral-800 text-sm text-white hover:bg-neutral-700"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="h-9 bg-gradient-to-r from-blue-600 to-blue-700 text-sm font-semibold shadow-lg shadow-blue-500/30 hover:from-blue-700 hover:to-blue-800"
                        >
                            {processing ? (
                                <>
                                    <span className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="mr-2 h-4 w-4" />
                                    Create Transaction
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
