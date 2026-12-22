import React from 'react';
import { Link, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, Lock, Edit, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import { Budget } from './types';
import { formatDate, getTodayDate } from './utils';

interface BudgetHeaderProps {
    budget: Budget;
}

export const BudgetHeader: React.FC<BudgetHeaderProps> = ({ budget }) => {
    const handleCloseBudget = () => {
        Swal.fire({
            icon: 'warning',
            title: 'Close Budget?',
            text: "Are you sure you want to close this budget? You won't be able to edit it afterwards.",
            showCancelButton: true,
            confirmButtonColor: '#f59e0b',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, close budget',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(`/wallet/budgets/${budget.id}/close`);
            }
        });
    };

    const handleReopenBudget = () => {
        Swal.fire({
            icon: 'question',
            title: 'Reopen Budget?',
            text: 'Are you sure you want to reopen this budget? You will be able to edit it again.',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, reopen',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(`/wallet/budgets/${budget.id}/reopen`);
            }
        });
    };

    const handleDeleteBudget = () => {
        Swal.fire({
            icon: 'warning',
            title: 'Delete Budget?',
            text: 'Are you sure you want to delete this budget? This action cannot be undone!',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete permanently',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/wallet/budgets/${budget.id}`, {
                    onSuccess: () => {
                        window.location.href = '/wallet/budgets';
                    }
                });
            }
        });
    };

    const getStatusBadge = () => {
        if (budget.status === 'closed') {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-gray-700 bg-gray-200 rounded-full">
                    <Lock className="w-3 h-3" />
                    Closed
                </span>
            );
        }
        if (budget.is_over_budget) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-red-700 bg-red-100 rounded-full">
                    <AlertCircle className="w-3 h-3" />
                    Over Budget
                </span>
            );
        }
        if (budget.is_near_limit) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-orange-700 bg-orange-100 rounded-full">
                    <AlertCircle className="w-3 h-3" />
                    Near Limit
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-green-700 bg-green-100 rounded-full">
                On Track
            </span>
        );
    };

    return (
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex items-center gap-3 mb-3">
                    <Link
                        href="/wallet/budgets"
                        className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    </Link>
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{budget.name}</h1>
                            {getStatusBadge()}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
                            <span>
                                {formatDate(budget.current_period_start)} - {formatDate(budget.current_period_end)}
                            </span>
                            <span>•</span>
                            <span>
                                <Calendar className="w-3 h-3 inline mr-1" />
                                Today: {getTodayDate()}
                            </span>
                        </div>
                    </div>
                    {budget.status !== 'closed' && (
                        <div className="flex items-center gap-2">
                            <Link
                                href={`/wallet/budgets/${budget.id}/edit`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                                <Edit className="w-3.5 h-3.5" />
                                Edit
                            </Link>
                            <button
                                onClick={handleCloseBudget}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                                <Lock className="w-3.5 h-3.5" />
                                Close
                            </button>
                        </div>
                    )}
                    {budget.status === 'closed' && (
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleReopenBudget}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
                                title="Reactivate this budget"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
                                    <path d="M21 3v5h-5"/>
                                    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
                                    <path d="M3 21v-5h5"/>
                                </svg>
                                Reopen
                            </button>
                            <button
                                onClick={handleDeleteBudget}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition-colors"
                                title="Delete this budget permanently"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 6h18"/>
                                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                                    <line x1="10" y1="11" x2="10" y2="17"/>
                                    <line x1="14" y1="11" x2="14" y2="17"/>
                                </svg>
                                Delete
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
