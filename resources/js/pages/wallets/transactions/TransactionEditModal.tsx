// resources/js/pages/wallets/transactions/TransactionEditModal.tsx
// VERSION: 3.0 - With Icon & Color Pickers + Fixed Save
// LAST UPDATED: 2025-01-14

import { useForm } from '@inertiajs/react';
import { FormEventHandler, useState, useEffect } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, DollarSign, Sparkles, Target, Edit3 } from 'lucide-react';
import IconPicker from '@/pages/wallets/Category/IconPicker';
import ColorPicker from '@/pages/wallets/subcategory/ColorPicker';

interface Color {
    id: number;
    color_name: string;
    color_code: string;
}

interface Transaction {
    id: number;
    name: string;
    icon: string | null;
    color_id: string | null;
    color?: Color | null;
    status: 'active' | 'inactive';
    target_amount: string | null;
    saved_amount: string | null;
    target_date: string | null;
    current_date: string | null;
    note: string | null;
}

interface TransactionEditModalProps {
    transaction: Transaction | null;
    onClose: () => void;
    colors: Color[];
}

export default function TransactionEditModal({ transaction, onClose, colors }: TransactionEditModalProps) {
    if (!transaction) return null;

    const [selectedIconName, setSelectedIconName] = useState(transaction.icon || 'Wallet');
    const [selectedColorCode, setSelectedColorCode] = useState(
        transaction.color?.color_code || colors[0]?.color_code || '#6366f1'
    );

    const { data, setData, put, processing, errors } = useForm({
        name: transaction.name || '',
        icon: transaction.icon || 'Wallet',
        color_id: transaction.color_id || '',
        status: transaction.status || 'active',
        target_amount: transaction.target_amount || '',
        saved_amount: transaction.saved_amount || '',
        target_date: transaction.target_date ? transaction.target_date.split('T')[0] : '',
        current_date: transaction.current_date ? transaction.current_date.split('T')[0] : '',
        note: transaction.note || '',
    });

    // Update icon and color when transaction changes
    useEffect(() => {
        if (transaction.icon) setSelectedIconName(transaction.icon);
        if (transaction.color?.color_code) setSelectedColorCode(transaction.color.color_code);
    }, [transaction]);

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

        // ✅ FIXED: Correct Inertia put syntax
        put(route('transactions.update', transaction.id), {
            ...submitData,
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent
                className="max-h-[92vh] overflow-y-auto border-neutral-700/50 bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 p-0 text-white sm:max-w-[680px]"
                style={{ zIndex: 50 }}
            >
                {/* Header */}
                <DialogHeader className="relative border-b border-neutral-700/50 px-5 py-3">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg">
                            <Edit3 className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-bold leading-tight">Edit Transaction</DialogTitle>
                            <p className="text-xs text-neutral-400">Update your savings goal</p>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
                    {/* Basic Info */}
                    <div className="rounded-lg border border-neutral-700/50 bg-neutral-800/30 p-3 backdrop-blur-sm">
                        <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-neutral-300">
                            <Sparkles className="h-3.5 w-3.5 text-orange-400" />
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
                                />
                                <InputError message={errors.name} className="mt-1" />
                            </div>

                            {/* ✅ FIXED: Higher z-index */}
                            <div className="relative" style={{ zIndex: 100 }}>
                                <IconPicker
                                    selectedIcon={selectedIconName}
                                    onSelectIcon={(icon) => {
                                        setSelectedIconName(icon);
                                        setData('icon', icon);
                                    }}
                                />
                                <InputError message={errors.icon} className="mt-1" />
                            </div>

                            <div className="relative" style={{ zIndex: 100 }}>
                                <ColorPicker
                                    value={selectedColorCode}
                                    onChange={(color) => {
                                        setSelectedColorCode(color);
                                        const matchingColor = colors.find(
                                            (c) => c.color_code.toUpperCase() === color.toUpperCase()
                                        );
                                        if (matchingColor) {
                                            setData('color_id', matchingColor.id.toString());
                                        }
                                    }}
                                    recentColors={colors.slice(0, 10).map((c) => c.color_code)}
                                />
                                <InputError message={errors.color_id} className="mt-1" />
                            </div>

                            <div className="md:col-span-2">
                                <Label htmlFor="status" className="text-xs text-neutral-300">
                                    Status *
                                </Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) => setData('status', value as 'active' | 'inactive')}
                                >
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
                    <div className="rounded-lg border border-neutral-700/50 bg-neutral-800/30 p-3 backdrop-blur-sm">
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
                    <div className="rounded-lg border border-neutral-700/50 bg-neutral-800/30 p-3 backdrop-blur-sm">
                        <Label htmlFor="note" className="text-xs text-neutral-300">
                            Additional Notes
                        </Label>
                        <Textarea
                            id="note"
                            value={data.note}
                            onChange={(e) => setData('note', e.target.value)}
                            className="mt-1 min-h-[60px] border-neutral-600 bg-neutral-700/50 text-sm text-white"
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
                            className="h-9 bg-gradient-to-r from-orange-600 to-orange-700 text-sm font-semibold shadow-lg shadow-orange-500/30 hover:from-orange-700 hover:to-orange-800"
                        >
                            {processing ? (
                                <>
                                    <span className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                    Updating...
                                </>
                            ) : (
                                <>
                                    <Edit3 className="mr-2 h-4 w-4" />
                                    Update Transaction
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
