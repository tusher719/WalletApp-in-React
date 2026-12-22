import { ArrowDownCircle, ArrowUpCircle, PiggyBank } from 'lucide-react';

interface StatsHeaderProps {
    totalIncome: number;
    totalExpense: number;
    totalSavings: number;
}

const styles = {
    income: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/35 dark:text-emerald-400',
    expense: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/35 dark:text-rose-400',
    savings: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/35 dark:text-sky-400',
};

export default function StatsHeader({ totalIncome, totalExpense, totalSavings }: StatsHeaderProps) {
    const stats = [
        { label: 'Total income', value: totalIncome, icon: ArrowUpCircle, style: styles.income },
        { label: 'Total expense', value: totalExpense, icon: ArrowDownCircle, style: styles.expense },
        { label: 'Net savings', value: totalSavings, icon: PiggyBank, style: styles.savings },
    ];
    return (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
            {stats.map(({ label, value, icon: Icon, style }) => (
                <div key={label} className={`flex min-w-0 items-start justify-between gap-3 rounded-xl border p-2.5 sm:p-4 ${style}`}>
                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 sm:block">
                        <p className="text-sm font-medium">{label}</p>
                        <p className="break-all text-lg sm:mt-1 sm:text-xl font-bold tracking-tight text-foreground tabular-nums">
                            ৳{value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </p>
                    </div>
                    <Icon aria-hidden className="hidden size-6 shrink-0 sm:block" />
                </div>
            ))}
        </div>
    );
}
