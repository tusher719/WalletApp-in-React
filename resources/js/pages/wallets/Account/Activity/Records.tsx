// resources/js/pages/wallets/Account/Activity/Records.tsx
/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: Activity/Records.tsx
Version: v2.0.0
Last Updated: 2025-01-17

✅ Completed Features:
- Account info display (icon, name, type)
- Balance display with currency
- Removed date badge (moved to Header)
- Removed refresh button (moved to Header)
- Clean, focused component

❌ Pending Tasks:
- None

🛠 AI Workflow Rules:
DO:
- Keep account info display clean
- Use accountIcons mapping correctly
- Maintain responsive grid layout

DON'T:
- Re-add date badge or refresh (now in Header)
- Remove account icon logic
- Change currency display format

📊 Version Bump Rules:
- Patch (x.x.1): Styling tweaks
- Minor (x.1.0): New display field
- Major (2.0.0): Component restructure (DONE)

📜 Updates Log:
- v2.0.0 (2025-01-17): Removed date badge & refresh, cleaned up
- v1.0.0 (Initial): Basic account info display
========================================
*/

import { Wallet } from 'lucide-react';
import type { Account } from './accountIcons';
import { accountIcons } from './accountIcons';
import TimeAgo from '@/components/TimeAgo';

interface RecordsProps {
    account: Account;
}

export default function Records({ account }: RecordsProps) {
    const Icon = accountIcons[account.account_type] || Wallet;

    return (
        <div className="grid grid-cols-1 items-center gap-6 rounded-xl border border-gray-200 bg-white p-5 shadow-xs sm:grid-cols-2 dark:border-gray-800 dark:bg-gray-900">
            {/* Left Side: Account Info */}
            <div className="flex items-center gap-4">
                <div
                    className="flex h-16 w-16 items-center justify-center rounded-md border border-gray-300 dark:border-gray-600"
                    style={{ backgroundColor: account.color || '#ab47bc' }}
                >
                    <Icon className="h-12 w-12 text-gray-700 dark:text-white" />
                </div>
                <div className="space-y-1">
                    <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Name</p>
                        <p className="text-lg font-semibold text-gray-900 dark:text-white">{account.name}</p>
                    </div>
                    <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Type</p>
                        <p className="text-lg font-semibold text-gray-900 dark:text-white">{account.account_type}</p>
                    </div>
                </div>
            </div>

            {/* Right Side: Balance */}
            <div className="flex flex-col sm:items-end justify-center space-y-1">
                <div>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Balance</p>
                    <p className="text-md font-bold text-gray-900 dark:text-white">
                        <span className="mr-1 text-gray-700 dark:text-gray-300">{account.currency || 'BDT'}</span>
                        {new Intl.NumberFormat('en-US').format(account.amount)}
                    </p>
                </div>
                {account.updated_at && (
                    <TimeAgo date={account.updated_at} label="Last updated" />
                )}
            </div>
        </div>
    );
}
