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
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';

import { type BreadcrumbItem } from '@/types';
import type { Template, Account, Category, Tag } from './types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Transaction Templates', href: '/walletcat' },
];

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

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                            <LayoutGrid className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                                Templates
                                <Sparkles className="h-4 w-4 text-emerald-500" />
                            </h1>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                Create reusable templates for quick transactions
                            </p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                        <Button
                            onClick={() => openModal()}
                            className="h-10 px-4 flex items-center gap-2"
                        >
                            <Receipt className="h-4 w-4" />
                            <span>Add Transaction</span>
                        </Button>

                        <Button
                            variant="outline"
                            onClick={() => setShowCreateModal(true)}
                            className="h-10 px-4 flex items-center gap-2"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Create Template</span>
                        </Button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {[
                        { label: 'Total', value: stats.total, icon: LayoutGrid },
                        { label: 'Favorites', value: stats.favorites, icon: Star },
                        { label: 'Income', value: stats.income, icon: TrendingUp },
                        { label: 'Expense', value: stats.expense, icon: TrendingDown },
                        { label: 'Transfer', value: stats.transfer, icon: ArrowRightLeft },
                    ].map((stat, idx) => (
                        <div
                            key={idx}
                            className={`rounded-xl border border-neutral-200/70 bg-white/80 p-3.5 backdrop-blur-sm transition-all hover:border-emerald-500/40 hover:shadow-sm dark:border-neutral-800 dark:bg-neutral-900/60 ${idx === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-[10px] font-medium text-neutral-500 uppercase tracking-wider">{stat.label}</p>
                                    <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-0.5">{stat.value}</p>
                                </div>
                                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                                    <stat.icon className="h-4 w-4" />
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
                                <Button
                                    onClick={() => setShowCreateModal(true)}
                                    className="flex items-center gap-2"
                                >
                                    <Plus className="h-4 w-4" />
                                    Create Your First Template
                                </Button>
                            )}
                        </div>
                    )}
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

        </AppLayout>
    );
}
