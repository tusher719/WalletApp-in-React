// resources/js/Pages/wallets/Account/Activity.tsx
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ChevronLeft, DollarSign, HandCoins, PiggyBank, Smartphone, TrendingUp, Wallet } from 'lucide-react';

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

type AccountType = keyof typeof accountIcons;

interface Account {
    id: number;
    account_type: AccountType;
    name: string;
    color?: string;
    currency?: string;
    amount: number;
    slug: string;
}

export default function Activity({ account }: { account: Account }) {
    const { delete: destroy, processing } = useForm({
        name: account.name,
        color: account.color || '#ab47bc',
        account_type: account.account_type,
        amount: account.amount,
        currency: account.currency || 'BDT',
        slug: account.slug,
    });

    const Icon = accountIcons[account.account_type] || Wallet;


    const handleDelete = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        if (confirm('Are you sure you want to delete this account?')) {
            destroy(route('account.destroy', account.id), {
                onSuccess: () => {
                    window.location.href = route('account.index');
                },
            });
        }
    };

    const breadcrumbs = [{ title: 'Accounts', href: '/account' },
        { title: account.name, href: `/account/${account.id}` }
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Account - ${account.name}`} />
            <div className="container mx-auto p-4">
                <h1 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">{account.name}</h1>
                <div className="overflow-hidden rounded-lg bg-white shadow-sm dark:bg-gray-700">
                    <div className="flex items-center justify-between bg-gray-300 p-4">
                        <div className="flex items-center font-bold text-gray-800">
                            <div className="cursor-pointer rounded p-2 hover:bg-gray-400/50">
                                <Link href={route('account.index')} className="block w-full">
                                    <ChevronLeft className="h-8 w-8 dark:text-gray-700" />
                                </Link>
                            </div>
                            Account Detail
                        </div>
                        <div>
                            <button
                                type="button"
                                disabled={processing}
                                className="border-primary-600 text-primary-600 shadow-primary-3 hover:bg-primary-600/50 hover:shadow-primary-2 active:bg-primary-600 active:shadow-primary-2 dark:hover:shadow-dark-strong dark:focus:shadow-dark-strong dark:active:shadow-dark-strong mr-2 inline-block cursor-pointer rounded border-2 px-6 pt-2.5 pb-2 text-xs leading-normal font-bold uppercase transition duration-150 ease-in-out hover:text-white focus:ring-0 focus:outline-none motion-reduce:transition-none dark:shadow-black/30"
                            >
                                {processing ? 'Saving...' : 'Edit'}
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={processing}
                                className="shadow-primary-3 hover:shadow-primary-2 active:shadow-primary-2 dark:hover:shadow-dark-strong dark:focus:shadow-dark-strong dark:active:shadow-dark-strong mr-2 inline-block cursor-pointer rounded border-2 border-red-600 px-6 pt-2.5 pb-2 text-xs leading-normal font-bold text-red-600 uppercase transition duration-150 ease-in-out hover:bg-red-600/50 hover:text-white focus:ring-0 focus:outline-none active:bg-red-600 motion-reduce:transition-none dark:shadow-black/30"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 items-center gap-6 bg-gray-200 p-4 shadow sm:grid-cols-3 dark:bg-gray-800" style={{
                        backgroundColor: account.color
                        ? `${account.color}3D`
                        : 'rgba(171, 71, 188, 0.3)',
                    }}>
                        {/* Icon */}
                        <div className="flex items-center gap-4">
                            <div
                                className="flex h-16 w-16 items-center justify-center rounded-md border border-gray-300 dark:border-gray-600"
                                style={{ backgroundColor: account.color || '#ab47bc' }}
                            >
                                <Icon className="h-12 w-12 text-gray-700 dark:text-white" />
                            </div>
                            {/* Account Info */}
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
                        {/* Balance */}
                        <div className="md:text-left sm:text-right">
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Balance</p>
                            <p className="text-md font-bold text-gray-900 dark:text-white">
                                <span className="mr-1 text-gray-700 dark:text-gray-300">{account.currency || 'BDT'}</span>
                                {new Intl.NumberFormat('en-US').format(account.amount)}
                            </p>
                        </div>
                    </div>
                    <div className="bg-sky-400 p-4"></div>
                </div>

                <div className="rounded-lg bg-white p-6 mt-4 shadow-sm dark:bg-gray-700">
                    <div className="mb-4 flex items-center">
                        <h1>Hello World!</h1>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
