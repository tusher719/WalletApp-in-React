import type { DateRangeOutput } from '@/components/DateRangePicker/index';
import DateRangePicker from '@/components/DateRangePicker/index';
import { Button } from '@/components/ui/button';
import { useTransactionModal } from '@/contexts/TransactionModalContext';
import AuthenticatedLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import dayjs from 'dayjs';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import '../../../../css/dashboard.css';
import BudgetPanel, { type Budget } from './BudgetPanel';
import CategoryPanel, { type Category } from './CategoryPanel';
import ComparisonPanel, { type Comparison } from './ComparisonPanel';
import { periodTitle } from './format';
import HealthPanel from './HealthPanel';
import IncomeExpensePanel, { type TrendPoint } from './IncomeExpensePanel';
import RecentActivity, { type Transaction } from './RecentActivity';
import SafeToSpendPanel, { type SafeToSpend } from './SafeToSpendPanel';
import TodayTasksPanel, { type TodayTasks } from './TodayTasksPanel';
import UpcomingPanel, { type Upcoming } from './UpcomingPanel';
import WalletPanel, { type Account } from './WalletPanel';

interface Props {
    auth: { user: unknown };
    summary: {
        total_balance: number;
        /** The part of it that lies in goals. */
        in_savings: number;
        current_income: number;
        current_expense: number;
        current_savings: number;
        income_change: number;
        expense_change: number;
        savings_change: number;
        total_transactions: number;
    };
    comparison: Comparison;
    dateRange: { start: string; end: string; label: string };
    accounts: Account[];
    trendData: TrendPoint[];
    recentTransactions: Transaction[];
    topCategories: Category[];
    budgets: Budget[];
    safeToSpend: SafeToSpend;
    todayTasks: TodayTasks;
    upcoming: Upcoming | null;
}

export default function DashboardIndex({
    auth,
    summary,
    comparison,
    dateRange,
    accounts = [],
    trendData = [],
    recentTransactions = [],
    topCategories = [],
    budgets = [],
    safeToSpend,
    todayTasks,
    upcoming,
}: Props) {
    const { openModal } = useTransactionModal();

    const handleDateRangeChange = (range: DateRangeOutput) => {
        if (!range.start_date || !range.end_date) return;
        router.get('/dashboard', { start_date: range.start_date, end_date: range.end_date }, { preserveState: false, preserveScroll: true });
    };

    const pickerValue = useMemo(
        () => (dateRange.start && dateRange.end ? { from: dayjs(dateRange.start).toDate(), to: dayjs(dateRange.end).toDate() } : undefined),
        [dateRange.start, dateRange.end],
    );

    const count = summary.total_transactions;

    // Days of the period that have already happened, so a half-finished month is not averaged over all its days.
    const lastDay = dayjs(dateRange.end).isAfter(dayjs(), 'day') ? dayjs() : dayjs(dateRange.end);
    const elapsedDays = Math.max(0, lastDay.startOf('day').diff(dayjs(dateRange.start).startOf('day'), 'day') + 1);

    return (
        <AuthenticatedLayout user={auth.user} breadcrumbs={[{ title: 'Dashboard', href: '/dashboard' }]}>
            <Head title="Dashboard" />

            <div className="dash">
                <div className="dash-toolbar">
                    <div>
                        <h1>{periodTitle(dateRange.start, dateRange.end)}</h1>
                        <p>{count === 0 ? 'No transactions in this period' : `${count} ${count === 1 ? 'transaction' : 'transactions'}`}</p>
                    </div>
                    <div className="dash-actions">
                        <DateRangePicker value={pickerValue} onChange={handleDateRangeChange} placeholder="Select date range" />
                        <Button onClick={() => openModal()} className="dash-add cursor-pointer gap-2 font-semibold">
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            Add transaction
                        </Button>
                    </div>
                </div>

                <SafeToSpendPanel data={safeToSpend} />
                <TodayTasksPanel data={todayTasks} />
                {upcoming && <UpcomingPanel data={upcoming} />}

                <div className="dash-overview">
                    <WalletPanel accounts={accounts} total={summary.total_balance} saved={summary.in_savings} />
                    <IncomeExpensePanel summary={summary} trendData={trendData} />
                </div>

                <div className="dash-insights">
                    <HealthPanel
                        summary={summary}
                        previousExpense={Number(comparison.previous?.total_expense) || 0}
                        trendData={trendData}
                        days={elapsedDays}
                    />
                    <ComparisonPanel comparison={comparison} />
                </div>

                <div className="dash-details">
                    <RecentActivity transactions={recentTransactions} />
                    <CategoryPanel categories={topCategories} totalExpense={summary.current_expense} range={dateRange} />
                    <BudgetPanel budgets={budgets} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
