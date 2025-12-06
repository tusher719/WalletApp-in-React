// resources/js/components/Budget/BreakdownTab.tsx
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { BreakdownItem, COLORS } from './types';
import { PieChartTooltip } from './EnhancedTooltip';
import { formatCurrency } from './utils';

interface BreakdownTabProps {
    title: string;
    data: BreakdownItem[];
}

export const BreakdownTab: React.FC<BreakdownTabProps> = ({ title, data }) => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">{title}</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie
                                data={data}
                                dataKey="amount"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={80}
                                label={(entry) => `${entry.percentage}%`}
                                labelStyle={{ fontSize: '11px', fontWeight: 'bold' }}
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip content={<PieChartTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="space-y-2">
                    {data.map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                            <div className="flex items-center gap-2">
                                <div
                                    className="w-3 h-3 rounded flex-shrink-0"
                                    style={{ backgroundColor: item.color || COLORS[index % COLORS.length] }}
                                />
                                <span className="font-medium text-gray-900 dark:text-white text-sm">{item.name}</span>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-gray-900 dark:text-white text-sm">{formatCurrency(item.amount)}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{item.percentage}%</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
