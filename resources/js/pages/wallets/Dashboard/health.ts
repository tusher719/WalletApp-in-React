export type Level = 'low' | 'mid' | 'good' | 'none';

export interface Gauge {
    key: 'balance' | 'flow' | 'spending';
    label: string;
    value: number;
    /** 0 is the worst end of the gauge, 1 the best. */
    score: number;
    level: Level;
    reason: string;
}

/** Places a value on the gauge. Each pair of neighbouring stops fills one third of the arc. */
function place(value: number, [worst, mid, good, best]: [number, number, number, number]) {
    const stops = [worst, mid, good, best];
    const rising = best > worst;
    for (let i = 0; i < 3; i++) {
        const [from, to] = [stops[i], stops[i + 1]];
        if (rising ? value < to : value > to) return Math.max(0, (i + (value - from) / (to - from)) / 3);
    }
    return 1;
}

const levelOf = (score: number): Level => (score < 1 / 3 ? 'low' : score < 2 / 3 ? 'mid' : 'good');

interface Input {
    balance: number;
    income: number;
    expense: number;
    previousExpense: number;
    days: number;
}

export function moneyHealth({ balance, income, expense, previousExpense, days }: Input): Gauge[] {
    const gauge = (key: Gauge['key'], label: string, value: number, score: number | null, reason: string): Gauge => ({
        key,
        label,
        value,
        score: score ?? 0.5,
        level: score === null ? 'none' : levelOf(score),
        reason,
    });

    // Balance: how many months it would last at this period's pace of spending.
    const monthlySpend = days > 0 ? (expense / days) * 30 : 0;
    const months = monthlySpend > 0 ? balance / monthlySpend : null;
    const balanceGauge =
        balance <= 0
            ? gauge('balance', 'Balance', balance, 0, balance < 0 ? 'Below zero' : 'Nothing left')
            : months === null
              ? gauge('balance', 'Balance', balance, null, 'No spending to compare with')
              : gauge(
                    'balance',
                    'Balance',
                    balance,
                    place(months, [0, 1, 3, 6]),
                    months > 24 ? 'Covers over 2 years of spending' : `Covers ${months.toFixed(1)} months of spending`,
                );

    // Cash flow: share of income kept.
    const net = income - expense;
    const kept = income > 0 ? (net / income) * 100 : null;
    const flowGauge =
        kept === null
            ? gauge('flow', 'Cash flow', net, net < 0 ? 0 : null, net < 0 ? 'Spending without income' : 'No money in or out')
            : gauge(
                  'flow',
                  'Cash flow',
                  net,
                  place(kept, [-50, 0, 20, 50]),
                  kept < 0 ? `Spent ${Math.round(-kept)}% more than income` : `Kept ${Math.round(kept)}% of income`,
              );

    // Spending: compared with the previous period, less is better.
    const ratio = previousExpense > 0 ? (expense / previousExpense) * 100 : null;
    const difference = ratio === null ? 0 : Math.round(ratio - 100);
    const spendingGauge =
        ratio === null
            ? gauge('spending', 'Spending', expense, null, 'No last period to compare')
            : gauge(
                  'spending',
                  'Spending',
                  expense,
                  place(ratio, [160, 110, 90, 40]),
                  difference === 0 ? 'Same as last period' : `${Math.abs(difference)}% ${difference > 0 ? 'more' : 'less'} than last period`,
              );

    return [balanceGauge, flowGauge, spendingGauge];
}
