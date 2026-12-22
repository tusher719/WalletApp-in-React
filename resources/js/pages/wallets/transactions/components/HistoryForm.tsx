// resources/js/pages/wallets/transactions/components/HistoryForm.tsx
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import InputError from '@/components/input-error';
import { TransactionHistory } from '../types';

interface HistoryFormProps {
    data: any;
    setData: (key: string, value: any) => void;
    processing: boolean;
    errors: any;
    bgColor: string;
    editingHistory: TransactionHistory | null;
    onSubmit: (e: React.FormEvent) => void;
    onCancel: () => void;
}

export default function HistoryForm({
    data,
    setData,
    processing,
    errors,
    bgColor,
    editingHistory,
    onSubmit,
    onCancel,
}: HistoryFormProps) {
    return (
        <div className="sticky top-0 rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-800/50">
            <h3 className="mb-2 text-sm font-semibold text-neutral-900 dark:text-white">
                {editingHistory ? 'Edit History' : 'Add History'}
            </h3>
            <form onSubmit={onSubmit} className="space-y-2">
                <Tabs value={data.type} onValueChange={(value) => setData('type', value)}>
                    <TabsList className="grid w-full grid-cols-3 bg-neutral-200/80 dark:bg-neutral-900">
                        <TabsTrigger
                            value="income"
                            className="text-xs data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
                        >
                            Income
                        </TabsTrigger>
                        <TabsTrigger
                            value="expense"
                            className="text-xs data-[state=active]:bg-rose-600 data-[state=active]:text-white"
                        >
                            Expense
                        </TabsTrigger>
                        <TabsTrigger
                            value="gift"
                            className="text-xs data-[state=active]:bg-purple-600 data-[state=active]:text-white"
                        >
                            Gift
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <div>
                    <Label className="text-[10px] text-neutral-600 dark:text-neutral-400">Amount *</Label>
                    <Input
                        type="number"
                        step="0.01"
                        value={data.amount}
                        onChange={(e) => setData('amount', e.target.value)}
                        className="h-8 border-neutral-300 bg-white text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                        placeholder="0.00"
                    />
                    <InputError message={errors.amount} />
                </div>

                <div>
                    <Label className="text-[10px] text-neutral-600 dark:text-neutral-400">Payment Method *</Label>
                    <Select value={data.payment_method} onValueChange={(value) => setData('payment_method', value)}>
                        <SelectTrigger className="h-8 border-neutral-300 bg-white text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="border-neutral-200 bg-white text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white">
                            <SelectItem value="cash">Cash</SelectItem>
                            <SelectItem value="bkash">bKash</SelectItem>
                            <SelectItem value="nagad">Nagad</SelectItem>
                            <SelectItem value="rocket">Rocket</SelectItem>
                            <SelectItem value="bank">Bank</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {['bkash', 'nagad', 'rocket'].includes(data.payment_method) && (
                    <>
                        <div>
                            <Label className="text-[10px] text-neutral-600 dark:text-neutral-400">Charge</Label>
                            <Input
                                type="number"
                                step="0.01"
                                value={data.charge}
                                onChange={(e) => setData('charge', e.target.value)}
                                className="h-8 border-neutral-300 bg-white text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                                placeholder="0.00"
                            />
                        </div>
                        <div>
                            <Label className="text-[10px] text-neutral-600 dark:text-neutral-400">Transaction Ref</Label>
                            <Input
                                value={data.transaction_ref}
                                onChange={(e) => setData('transaction_ref', e.target.value)}
                                className="h-8 border-neutral-300 bg-white text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                                placeholder="TXN-XXXXXXXX"
                            />
                        </div>
                    </>
                )}

                <div>
                    <Label className="text-[10px] text-neutral-600 dark:text-neutral-400">Status *</Label>
                    <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                        <SelectTrigger className="h-8 border-neutral-300 bg-white text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="border-neutral-200 bg-white text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white">
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="failed">Failed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div>
                    <Label className="text-[10px] text-neutral-600 dark:text-neutral-400">Date</Label>
                    <Input
                        type="date"
                        value={data.date}
                        onChange={(e) => setData('date', e.target.value)}
                        className="h-8 border-neutral-300 bg-white text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                    />
                </div>

                {/* Note */}
                <div>
                    <Label htmlFor="note" className="text-[10px] text-neutral-600 dark:text-neutral-400">
                        Additional Notes
                    </Label>
                    <Textarea
                        id="note"
                        value={data.note}
                        onChange={(e) => setData('note', e.target.value)}
                        className="mt-1 min-h-[60px] border-neutral-300 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                        placeholder="Add any details..."
                        rows={2}
                    />
                    <InputError message={errors.note} className="mt-1" />
                </div>

                <Button
                    type="submit"
                    disabled={processing}
                    className="h-8 w-full text-xs font-medium"
                    style={{ backgroundColor: bgColor }}
                >
                    {processing ? 'Saving...' : editingHistory ? 'Update' : 'Add History'}
                </Button>

                {editingHistory && (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onCancel}
                        className="h-8 w-full text-xs"
                    >
                        Cancel
                    </Button>
                )}
            </form>
        </div>
    );
}
