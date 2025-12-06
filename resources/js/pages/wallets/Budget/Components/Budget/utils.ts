// resources/js/components/Budget/utils.ts

export const formatCurrency = (amount: number) => {
    return `৳${amount.toLocaleString('en-BD', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

export const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    const currentYear = new Date().getFullYear();

    return currentYear === year ? `${day} ${month}` : `${day} ${month} ${year}`;
};

export const getTodayDate = () => {
    const today = new Date();
    const day = today.getDate();
    const month = today.toLocaleString('en-US', { month: 'short' });
    const year = today.getFullYear();
    return `${day} ${month} ${year}`;
};

export const getShortDay = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { weekday: 'short' });
};

export const getChartDataUpToToday = (dailySpending: { date: string; label: string; amount: number }[]) => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    return dailySpending.map(item => {
        const itemDate = new Date(item.date);
        const isFuture = itemDate > today;

        return {
            ...item,
            amount: isFuture ? null : item.amount,
            isFuture
        };
    });
};

export const calculateDaysElapsed = (startDate: string, currentDate: string = new Date().toISOString()) => {
    const start = new Date(startDate);
    const current = new Date(currentDate);
    const diffTime = Math.abs(current.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};
