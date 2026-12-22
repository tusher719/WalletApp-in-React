// resources/js/pages/wallets/transactions/utils/transactionHelpers.ts
import { Transaction } from '../types/transaction.types';
export const parseHexToRgb = (hex: string): string => {
    const cleanHex = hex.replace('#', '');
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    return `${r}, ${g}, ${b}`;
};
export const calculateProgress = (transaction: Transaction): number => {
    const saved = parseFloat(transaction.saved_amount || '0');
    const target = parseFloat(transaction.target_amount || '0');
    const gift = transaction.histories ? transaction.histories .filter((h) => h.type === 'gift') .reduce((total, h) => total + parseFloat(h.amount || '0'), 0) : 0;
    const totalSaved = saved + gift;
    return target > 0 ? Math.min(100, Math.round((totalSaved / target) * 100)) : 0;
};
export const calculateTotalGifts = (transaction: Transaction): number => {
    return transaction.histories ? transaction.histories .filter((h) => h.type === 'gift').reduce((total, h) => total + parseFloat(h.amount || '0'), 0) : 0;
};
export const calculateRemaining = (transaction: Transaction): number => {
    const saved = parseFloat(transaction.saved_amount || '0');
    const target = parseFloat(transaction.target_amount || '0');
    const gift = calculateTotalGifts(transaction);
    return Math.max(0, target - (saved + gift));
};
export const formatCurrency = (amount: string | number): string => {
    return Number(amount).toLocaleString();
};
export const formatDate = (dateString: string | null): string => {
    if (!dateString) return 'No date';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};
export const calculateDaysRemaining = (currentDate: string | null, targetDate: string | null): {
    days: number;
    status: 'upcoming' | 'due' | 'overdue' | 'met';
    message: string;
} => {
    if (!currentDate || !targetDate) {
        return { days: 0, status: 'upcoming', message: 'No dates set' };}
    const current = new Date(currentDate);
    const target = new Date(targetDate);
    const timeDiff = target.getTime() - current.getTime();
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (dayDiff > 0) {
        return {
            days: dayDiff,
            status: 'upcoming',
            message: `${dayDiff} day${dayDiff !== 1 ? 's' : ''} left`,
        };
    } else if (dayDiff === 0) {
        return { days: 0, status: 'due', message: 'Due today!' };
    } else {
        return {
            days: Math.abs(dayDiff),
            status: 'overdue',
            message: `Overdue by ${Math.abs(dayDiff)} day${Math.abs(dayDiff) !== 1 ? 's' : ''}`,
        };
    }
};
