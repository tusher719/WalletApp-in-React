// resources/js/pages/wallets/Templates/Index.tsx
// VERSION: 12.0 - ADDED: Global Add Transaction button

import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Plus, Search, Star, TrendingUp, TrendingDown, ArrowRightLeft, Sparkles, Filter, X, LayoutGrid, Receipt } from 'lucide-react';
import { useTransactionModal } from '@/contexts/TransactionModalContext';
import CreateModal from './CreateModal';
import EditModal from './EditModal';
import TemplateCard from './components/TemplateCard';
import toast from 'react-hot-toast';

interface BreadcrumbItem {
    title: string;
    href?: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Transaction Templates', href: '/walletcat' },
];

interface Account {
    id: number;
    name: string;
    icon?: string;
    color?: string;
}

interface Category {
    id: number;
    name: string;
    type: string;
    icon?: string;
    color?: string;
    subcategories?: any[];
}

interface Tag {
    id: number;
    name: string;
    color: string;
    icon: string;
}

interface Template {
    id: number;
    name: string;
    icon: string;
    color: string;
    type: 'income' | 'expense' | 'transfer';
    default_amount: number;
    account: Account;
    category: Category;
    subcategory?: any;
    to_account?: Account;
    default_note?: string;
    payment_method?: string;
    is_favorite: boolean;
    usage_count: number;
    tags: Tag[];
    created_at: string;
}

interface Props {
    templates: Template[];
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
}

export default function Index({ templates, accounts, categories, tags }: Props) {
    const { openModal } = useTransactionModal();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState<string>('all');

    const favoriteTemplates = templates.filter(t => t.is_favorite);
    const regularTemplates = templates.filter(t => !t.is_favorite);

    const filterTemplates = (templatesList: Template[]) => {
        return templatesList.filter(template => {
            const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                template.category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                template.default_note?.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesType = filterType === 'all' || template.type === filterType;
            return matchesSearch && matchesType;
        });
    };

    const filteredFavorites = filterTemplates(favoriteTemplates);
    const filteredRegular = filterTemplates(regularTemplates);
    const hasActiveFilters = searchQuery !== '' || filterType !== 'all';

    const stats = {
        total: templates.length,
        favorites: favoriteTemplates.length,
        income: templates.filter(t => t.type === 'income').length,
        expense: templates.filter(t => t.type === 'expense').length,
        transfer: templates.filter(t => t.type === 'transfer').length,
    };

    const handleEdit = (template: Template) => {
        setSelectedTemplate(template);
        setShowEditModal(true);
    };

    const handleDelete = (template: Template) => {
        if (confirm(`Are you sure you want to delete "${template.name}"?\nThis template has been used ${template.usage_count} times.`)) {
            router.delete(route('template.destroy', template.id), {
                preserveScroll: true,
                onSuccess: () => toast.success('Template deleted successfully'),
                onError: () => toast.error('Failed to delete template')
            });
        }
    };

    const handleToggleFavorite = (template: Template) => {
        router.post(route('template.favorite', template.id), {}, {
            preserveScroll: true,
            onSuccess: () => toast.success(template.is_favorite ? 'Removed from favorites' : 'Added to favorites')
        });
    };

    const clearFilters = () => {
        setSearchQuery('');
        setFilterType('all');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transaction Templates" />

            <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-100 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
                {/* Decorative Background */}
                <div className="fixed inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-0 right-0 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-gradient-to-tr from-violet-500/5 to-pink-500/5 rounded-full blur-3xl" />
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8 space-y-4 sm:space-y-8">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6">
                        <div className="flex items-start gap-3 sm:gap-4">
                            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-700 dark:from-zinc-100 dark:to-zinc-300 flex items-center justify-center shadow-xl shadow-zinc-900/20 dark:shadow-zinc-100/10">
                                <LayoutGrid className="h-6 w-6 sm:h-7 sm:w-7 text-white dark:text-zinc-900" />
                            </div>
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 sm:gap-3">
                                    Templates
                                    <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-amber-500" />
                                </h1>
                                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5 sm:mt-1">
                                    Create reusable templates for quick transactions
                                </p>
                            </div>
                        </div>

                        {/* ✅ NEW: Action Buttons */}
                        <div className="flex items-center gap-2 sm:gap-3">
                            {/* Add Transaction Button */}
                            <button
                                onClick={() => openModal()}
                                className="h-10 sm:h-12 px-4 sm:px-6 bg-gradient-to-r from-emerald-600 to-green-600 dark:from-emerald-500 dark:to-green-500 !text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:from-emerald-700 hover:to-green-700 dark:hover:from-emerald-600 dark:hover:to-green-600 shadow-xl shadow-emerald-900/20 dark:shadow-emerald-500/20 transition-all hover:scale-105"
                            >
                                <Receipt className="h-4 w-4 sm:h-5 sm:w-5" />
                                <span className="hidden sm:inline">Add Transaction</span>
                                <span className="sm:hidden">Add</span>
                            </button>

                            {/* Create Template Button */}
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="h-10 sm:h-12 px-4 sm:px-6 bg-zinc-900 dark:bg-zinc-100 !text-white dark:text-zinc-900 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:bg-zinc-800 dark:hover:bg-zinc-200 shadow-xl shadow-zinc-900/20 dark:shadow-zinc-100/10 transition-all hover:scale-105"
                            >
                                <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                                <span className="hidden sm:inline">Create Template</span>
                                <span className="sm:hidden">Create</span>
                            </button>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4">
                        {[
                            { label: 'Total', value: stats.total, icon: LayoutGrid, gradient: 'from-violet-500 to-purple-500', bg: 'violet' },
                            { label: 'Favorites', value: stats.favorites, icon: Star, gradient: 'from-amber-400 to-orange-500', bg: 'amber' },
                            { label: 'Income', value: stats.income, icon: TrendingUp, gradient: 'from-emerald-500 to-green-500', bg: 'emerald' },
                            { label: 'Expense', value: stats.expense, icon: TrendingDown, gradient: 'from-rose-500 to-pink-500', bg: 'rose' },
                            { label: 'Transfer', value: stats.transfer, icon: ArrowRightLeft, gradient: 'from-blue-500 to-cyan-500', bg: 'blue' },
                        ].map((stat, idx) => (
                            <div
                                key={idx}
                                className={`relative overflow-hidden bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-zinc-200/60 dark:border-zinc-700/60 p-3 sm:p-4 hover:shadow-xl hover:shadow-zinc-900/5 dark:hover:shadow-black/20 transition-all group ${idx === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
                            >
                                <div className={`absolute top-0 right-0 w-16 sm:w-20 h-16 sm:h-20 bg-gradient-to-br ${stat.gradient} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`} />
                                <div className="relative flex items-center justify-between">
                                    <div>
                                        <p className="text-[10px] sm:text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">{stat.label}</p>
                                        <p className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 mt-0.5 sm:mt-1">{stat.value}</p>
                                    </div>
                                    <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                                        <stat.icon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Search & Filters */}
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 sm:left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                            <input
                                type="text"
                                placeholder="Search templates..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full h-10 sm:h-12 pl-9 sm:pl-11 pr-9 sm:pr-11 text-sm bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200/60 dark:border-zinc-700/60 rounded-xl text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-zinc-100/10 focus:border-zinc-300 dark:focus:border-zinc-600 transition-all"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className="relative flex-1 sm:flex-none">
                                <select
                                    value={filterType}
                                    onChange={(e) => setFilterType(e.target.value)}
                                    className="w-full sm:w-auto h-10 sm:h-12 pl-3 sm:pl-4 pr-8 sm:pr-10 text-sm bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200/60 dark:border-zinc-700/60 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-zinc-100/10 appearance-none cursor-pointer min-w-[120px] sm:min-w-[160px]"
                                >
                                    <option value="all">All Types</option>
                                    <option value="income">Income</option>
                                    <option value="expense">Expense</option>
                                    <option value="transfer">Transfer</option>
                                </select>
                                <Filter className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                            </div>

                            {hasActiveFilters && (
                                <button
                                    onClick={clearFilters}
                                    className="h-10 sm:h-12 px-3 sm:px-4 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 border border-zinc-200/60 dark:border-zinc-700/60 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all flex items-center gap-1 sm:gap-2"
                                >
                                    <X className="h-4 w-4" />
                                    <span className="hidden sm:inline">Clear</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Results Info */}
                    {hasActiveFilters && (
                        <div className="flex items-center gap-2 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                            <Filter className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            <span>
                                Showing {filteredFavorites.length + filteredRegular.length} of {templates.length} templates
                            </span>
                        </div>
                    )}

                    {/* Favorites Section */}
                    {filteredFavorites.length > 0 && (
                        <div className="space-y-3 sm:space-y-4">
                            <div className="flex items-center gap-2 sm:gap-3">
                                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
                                    <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white fill-white" />
                                </div>
                                <h2 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100">Favorites</h2>
                                <span className="text-xs sm:text-sm text-zinc-400 dark:text-zinc-500">({filteredFavorites.length})</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                                {filteredFavorites.map(template => (
                                    <TemplateCard
                                        key={template.id}
                                        template={template}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                        onToggleFavorite={handleToggleFavorite}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* All Templates Section */}
                    {filteredRegular.length > 0 && (
                        <div className="space-y-3 sm:space-y-4">
                            <div className="flex items-center gap-2 sm:gap-3">
                                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-zinc-600 to-zinc-800 dark:from-zinc-300 dark:to-zinc-500 flex items-center justify-center shadow-lg">
                                    <LayoutGrid className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white dark:text-zinc-900" />
                                </div>
                                <h2 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                                    {filteredFavorites.length > 0 ? 'All Templates' : 'Templates'}
                                </h2>
                                <span className="text-xs sm:text-sm text-zinc-400 dark:text-zinc-500">({filteredRegular.length})</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                                {filteredRegular.map(template => (
                                    <TemplateCard
                                        key={template.id}
                                        template={template}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                        onToggleFavorite={handleToggleFavorite}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Empty State */}
                    {filteredFavorites.length === 0 && filteredRegular.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-12 sm:py-20 text-center">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-700 flex items-center justify-center mb-4 sm:mb-6 shadow-inner">
                                {hasActiveFilters ? (
                                    <Search className="h-8 w-8 sm:h-10 sm:w-10 text-zinc-400 dark:text-zinc-500" />
                                ) : (
                                    <Sparkles className="h-8 w-8 sm:h-10 sm:w-10 text-zinc-400 dark:text-zinc-500" />
                                )}
                            </div>
                            <h3 className="text-lg sm:text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                                {hasActiveFilters ? 'No templates found' : 'No templates yet'}
                            </h3>
                            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mb-4 sm:mb-6 max-w-md px-4">
                                {hasActiveFilters
                                    ? 'Try adjusting your search or filters'
                                    : 'Create your first template to quickly add recurring transactions'}
                            </p>
                            {hasActiveFilters ? (
                                <button
                                    onClick={clearFilters}
                                    className="h-10 sm:h-11 px-5 sm:px-6 text-sm font-medium text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all flex items-center gap-2"
                                >
                                    <X className="h-4 w-4" />
                                    Clear Filters
                                </button>
                            ) : (
                                <button
                                    onClick={() => setShowCreateModal(true)}
                                    className="h-10 sm:h-11 px-5 sm:px-6 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl font-semibold text-sm flex items-center gap-2 hover:bg-zinc-800 dark:hover:bg-zinc-200 shadow-xl shadow-zinc-900/20 dark:shadow-zinc-100/10 transition-all"
                                >
                                    <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                                    Create Your First Template
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Modals */}
            <CreateModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                accounts={accounts}
                categories={categories}
                tags={tags}
            />

            {selectedTemplate && (
                <EditModal
                    isOpen={showEditModal}
                    onClose={() => {
                        setShowEditModal(false);
                        setSelectedTemplate(null);
                    }}
                    template={selectedTemplate}
                    accounts={accounts}
                    categories={categories}
                    tags={tags}
                />
            )}

            {/* Custom Scrollbar Styles */}
            <style>{`
                .custom-scroll::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scroll::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scroll::-webkit-scrollbar-thumb {
                    background: rgba(0, 0, 0, 0.1);
                    border-radius: 3px;
                }
                .custom-scroll::-webkit-scrollbar-thumb:hover {
                    background: rgba(0, 0, 0, 0.2);
                }
                .dark .custom-scroll::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.1);
                }
                .dark .custom-scroll::-webkit-scrollbar-thumb:hover {
                    background: rgba(255, 255, 255, 0.2);
                }
            `}</style>
        </AppLayout>
    );
}
