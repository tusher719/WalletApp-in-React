import { Wallet, Calendar, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { Account } from './accountIcons';
import { accountIcons } from './accountIcons';

const STORAGE_KEY = 'records_date_range';

interface RecordsProps {
    account: Account;
    serverDateRange?: any;
    onRefreshStart?: () => void;
    onRefreshEnd?: () => void;
}

export default function Records({ account, serverDateRange, onRefreshStart, onRefreshEnd }: RecordsProps) {
    const Icon = accountIcons[account.account_type] || Wallet;
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [currentDateRange, setCurrentDateRange] = useState<any>(null);

    // ✅ Load date range from localStorage on mount
    useEffect(() => {
        const loadDateRange = () => {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    setCurrentDateRange(parsed);

                    // ✅ Only fetch if dates are different from server
                    if (
                        parsed.start_date !== serverDateRange?.start_date ||
                        parsed.end_date !== serverDateRange?.end_date
                    ) {
                        fetchWithDateRange(parsed.start_date, parsed.end_date);
                    }
                } catch (error) {
                    console.error('Failed to parse date range:', error);
                }
            }
        };

        loadDateRange();

        // ✅ Listen for localStorage changes (from Records page)
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === STORAGE_KEY && e.newValue) {
                try {
                    const parsed = JSON.parse(e.newValue);
                    setCurrentDateRange(parsed);
                    fetchWithDateRange(parsed.start_date, parsed.end_date);
                } catch (error) {
                    console.error('Failed to parse storage change:', error);
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, [serverDateRange]);

    // ✅ Fetch data with date range
    const fetchWithDateRange = (startDate: string, endDate: string) => {
        setIsRefreshing(true);
        onRefreshStart?.(); // ✅ Notify Activity that refresh started

        router.get(
            route('account.activity', account.slug),
            {
                start_date: startDate,
                end_date: endDate,
            },
            {
                preserveState: true,
                preserveScroll: true,
                only: ['records', 'stats', 'monthlyTrend', 'dateRange'],
                onFinish: () => {
                    setIsRefreshing(false);
                    onRefreshEnd?.(); // ✅ Notify Activity that refresh ended
                },
            }
        );
    };

    // ✅ Manual refresh button
    const handleRefresh = () => {
        if (currentDateRange) {
            fetchWithDateRange(currentDateRange.start_date, currentDateRange.end_date);
        } else {
            // Default: last 6 months
            const endDate = new Date().toISOString().split('T')[0];
            const startDate = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000)
                .toISOString()
                .split('T')[0];
            fetchWithDateRange(startDate, endDate);
        }
    };

    // ✅ Format date range for display
    const formatDateRange = () => {
        if (!currentDateRange || !currentDateRange.preset) {
            return 'All Time';
        }

        const presetLabels: Record<string, string> = {
            today: 'Today',
            yesterday: 'Yesterday',
            last7days: 'Last 7 Days',
            last30days: 'Last 30 Days',
            thisMonth: 'This Month',
            lastMonth: 'Last Month',
            thisYear: 'This Year',
        };

        return presetLabels[currentDateRange.preset] || 'Custom Range';
    };

    return (
        <div
            className="grid grid-cols-1 items-center gap-6 bg-gray-200 p-4 shadow sm:grid-cols-3 dark:bg-gray-800"
            style={{
                backgroundColor: account.color ? `${account.color}3D` : 'rgba(171, 71, 188, 0.3)',
            }}
        >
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

            {/* Middle: Balance */}
            <div className="sm:text-right md:text-left">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Balance</p>
                <p className="text-md font-bold text-gray-900 dark:text-white">
                    <span className="mr-1 text-gray-700 dark:text-gray-300">{account.currency || 'BDT'}</span>
                    {new Intl.NumberFormat('en-US').format(account.amount)}
                </p>
            </div>

            {/* Right Side: Date Range & Refresh Button */}
            <div className="flex items-center justify-end gap-3">
                <div className="flex items-center gap-2 rounded-lg bg-white/50 px-3 py-2 dark:bg-gray-700/50">
                    <div className="rounded-md bg-blue-500 p-1.5">
                        <Calendar className="h-4 w-4 text-white" />
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-gray-900 dark:text-white">
                            {formatDateRange()}
                        </p>
                        <p className="text-[10px] text-gray-600 dark:text-gray-400">
                            {currentDateRange ? (
                                <>
                                    {new Date(currentDateRange.start_date).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                    })}{' '}
                                    -{' '}
                                    {new Date(currentDateRange.end_date).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </>
                            ) : (
                                'Last 6 months'
                            )}
                        </p>
                    </div>
                </div>

                {/* Refresh Button */}
                <Button
                    onClick={handleRefresh}
                    disabled={isRefreshing}
                    size="sm"
                    variant="outline"
                    className="gap-1.5 bg-white dark:bg-gray-700"
                >
                    <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                    {isRefreshing ? 'Refreshing...' : 'Refresh'}
                </Button>
            </div>
        </div>
    );
}
