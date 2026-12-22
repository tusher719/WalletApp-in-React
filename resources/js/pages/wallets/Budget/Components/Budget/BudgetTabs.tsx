// resources/js/components/Budget/BudgetTabs.tsx
import React from 'react';

type TabType = 'overview' | 'categories' | 'subcategories' | 'tags' | 'accounts';

interface BudgetTabsProps {
    activeTab: TabType;
    setActiveTab: (tab: TabType) => void;
    categoryCount: number;
    subcategoryCount: number;
    tagCount: number;
    accountCount: number;
}

export const BudgetTabs: React.FC<BudgetTabsProps> = ({
    activeTab,
    setActiveTab,
    categoryCount,
    subcategoryCount,
    tagCount,
    accountCount
}) => {
    const getTabClass = (tab: TabType) => {
        return `px-3 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
            activeTab === tab
                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400 font-semibold'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
        }`;
    };

    return (
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex gap-2 overflow-x-auto">
                    <button onClick={() => setActiveTab('overview')} className={getTabClass('overview')}>
                        Overview
                    </button>
                    {categoryCount > 0 && (
                        <button onClick={() => setActiveTab('categories')} className={getTabClass('categories')}>
                            Categories ({categoryCount})
                        </button>
                    )}
                    {subcategoryCount > 0 && (
                        <button onClick={() => setActiveTab('subcategories')} className={getTabClass('subcategories')}>
                            Subcategories ({subcategoryCount})
                        </button>
                    )}
                    {tagCount > 0 && (
                        <button onClick={() => setActiveTab('tags')} className={getTabClass('tags')}>
                            Tags ({tagCount})
                        </button>
                    )}
                    {accountCount > 0 && (
                        <button onClick={() => setActiveTab('accounts')} className={getTabClass('accounts')}>
                            Accounts ({accountCount})
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
