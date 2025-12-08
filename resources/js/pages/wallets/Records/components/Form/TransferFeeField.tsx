// resources/js/pages/wallets/Records/components/Form/TransferFeeField.tsx
// VERSION: 1.0 - Transfer Fee Field Component
// PURPOSE: Conditional transfer fee input based on account type

import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { DollarSign } from 'lucide-react';

interface Account {
    id: number;
    name: string;
    account_type: string;
}

interface TransferFeeFieldProps {
    value: string;
    onChange: (value: string) => void;
    sourceAccountId: string;
    accounts: Account[];
}

const FEE_APPLICABLE_TYPES = ['bank', 'card', 'mobile', 'investment', 'other'];

export default function TransferFeeField({
    value,
    onChange,
    sourceAccountId,
    accounts
}: TransferFeeFieldProps) {
    const sourceAccount = accounts.find(a => a.id === Number(sourceAccountId));

    if (!sourceAccount || !FEE_APPLICABLE_TYPES.includes(sourceAccount.account_type)) {
        return null;
    }

    return (
        <div className="space-y-1.5">
            <Label className="text-xs flex items-center gap-1">
                <DollarSign className="h-3 w-3" />
                Transfer Fee (Optional)
                <span className="text-[10px] text-gray-500 ml-1">
                    ({sourceAccount.account_type} charges)
                </span>
            </Label>
            <div className="relative">
                <span className="absolute left-3 top-2.5 text-sm text-gray-500">৳</span>
                <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="0.00"
                    className="h-10 pl-8 text-right"
                />
            </div>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">
                Fee will be deducted from source account
            </p>
        </div>
    );
}
