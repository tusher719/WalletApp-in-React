// resources/js/Pages/wallets/Account/MainContent.tsx
import { Link } from '@inertiajs/react';
import { DollarSign, HandCoins, PiggyBank, Plus, Smartphone, TrendingUp, Wallet, Activity } from 'lucide-react';

const accountIcons = {
    General: Wallet,
    Cash: DollarSign,
    Savings: PiggyBank,
    Loan: HandCoins,
    bKash: Smartphone,
    Nagad: Smartphone,
    Rocket: Smartphone,
    Investment: TrendingUp,
};

export default function MainContent({ accounts }) {
    return (
        <div className="col-span-4 row-span-1 rounded p-4 sm:col-span-2 md:col-span-2 lg:col-span-4 dark:bg-gray-800">
            <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">Main Content</h2>
            {accounts.length > 0 ? (
                <ul className="grid gap-4">
                    {accounts.map((account) => {
                        const Icon = accountIcons[account.account_type] || Wallet; // Default to Wallet if no match
                        return (
                            <li key={account.id} className="rounded-lg bg-white p-4 shadow-sm dark:bg-gray-700 cursor-pointer">
                                <Link href={`/account/activity/${account.slug}`} className="block w-full">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <div
                                                className="mr-2 flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 dark:border-gray-500"
                                                style={{ backgroundColor: account.color || '#ab47bc' }}
                                            >
                                                <Icon className="h-6 w-6 text-gray-600 dark:text-white" />
                                            </div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{account.name}</h3>
                                        </div>
                                        <div>
                                            <p className="text-md text-gray-500 dark:text-gray-400">{account.account_type}</p>
                                        </div>
                                        <div className="flex w-[120px] justify-between items-center">
                                            <p className="text-md font-bold text-gray-500 dark:text-white">
                                                <span className="text-gray-400">{account.currency || 'BDT'} </span>
                                                {new Intl.NumberFormat('en-US').format(account.amount)}
                                            </p>
                                            <Activity className="h-4 w-4" />
                                        </div>
                                    </div>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">No accounts found.</p>
            )}
        </div>
    );
}
