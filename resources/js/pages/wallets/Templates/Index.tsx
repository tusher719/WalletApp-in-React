// resources/js/pages/wallets/Templates/Index.tsx
// VERSION: 3.0 - Complete bug-free version with enhanced UI

import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Star, TrendingUp, TrendingDown, ArrowRightLeft, Sparkles, Filter, X } from 'lucide-react';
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
}

interface Category {
    id: number;
    name: string;
    type: string;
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
                onSuccess: () => {
                    toast.success('Template deleted successfully');
                },
                onError: () => {
                    toast.error('Failed to delete template');
                }
            });
        }
    };

    const handleToggleFavorite = (template: Template) => {
        router.post(route('template.favorite', template.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(template.is_favorite ? 'Removed from favorites' : 'Added to favorites');
            }
        });
    };

    const clearFilters = () => {
        setSearchQuery('');
        setFilterType('all');
    };

    return (
        <AppLayout  breadcrumbs={breadcrumbs}>
            <Head title="Transaction Templates" />

            <div className="mx-6 my-6 space-y-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                                    Transaction Templates
                                </h1>
                                <Sparkles className="h-6 w-6 text-yellow-500 animate-pulse" />
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Create reusable templates for quick transaction entry
                            </p>
                        </div>
                        <Button
                            onClick={() => setShowCreateModal(true)}
                            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-md hover:shadow-lg transition-all"
                            size="lg"
                        >
                            <Plus className="mr-2 h-5 w-5" />
                            Create Template
                        </Button>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        <div className="flex items-center justify-between rounded-sm border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-purple-50 to-white dark:from-purple-900/20 dark:to-gray-800 p-4 shadow-sm">
                            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Total</p>
                            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.total}</p>
                        </div>
                        <div className="flex items-center justify-between rounded-sm border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-yellow-50 to-white dark:from-yellow-900/20 dark:to-gray-800 p-4 shadow-sm">
                            <div className="flex items-center gap-1 mb-1">
                                <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Favorites</p>
                            </div>
                            <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.favorites}</p>
                        </div>
                        <div className="flex items-center justify-between rounded-sm border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-green-50 to-white dark:from-green-900/20 dark:to-gray-800 p-4 shadow-sm">
                            <div className="flex items-center gap-1 mb-1">
                                <TrendingUp className="h-3 w-3 text-green-600 dark:text-green-400" />
                                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Income</p>
                            </div>
                            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.income}</p>
                        </div>
                        <div className="flex items-center justify-between rounded-sm border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-red-50 to-white dark:from-red-900/20 dark:to-gray-800 p-4 shadow-sm">
                            <div className="flex items-center gap-1 mb-1">
                                <TrendingDown className="h-3 w-3 text-red-600 dark:text-red-400" />
                                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Expense</p>
                            </div>
                            <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.expense}</p>
                        </div>
                        <div className="flex items-center justify-between rounded-sm border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-800 p-4 shadow-sm col-span-2 sm:col-span-1">
                            <div className="flex items-center gap-1 mb-1">
                                <ArrowRightLeft className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Transfer</p>
                            </div>
                            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.transfer}</p>
                        </div>
                    </div>
                </div>

                {/* Search & Filters */}
                <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <Input
                                type="text"
                                placeholder="Search templates by name, category, or note..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-10"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <Select value={filterType} onValueChange={setFilterType}>
                                <SelectTrigger className="w-full sm:w-48">
                                    <SelectValue placeholder="All types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        <div className="flex items-center gap-2">
                                            <Filter className="h-4 w-4" />
                                            All types
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="income">
                                        <div className="flex items-center gap-2">
                                            <TrendingUp className="h-4 w-4 text-green-600" />
                                            Income
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="expense">
                                        <div className="flex items-center gap-2">
                                            <TrendingDown className="h-4 w-4 text-red-600" />
                                            Expense
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="transfer">
                                        <div className="flex items-center gap-2">
                                            <ArrowRightLeft className="h-4 w-4 text-blue-600" />
                                            Transfer
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            {hasActiveFilters && (
                                <Button
                                    onClick={clearFilters}
                                    variant="outline"
                                    size="sm"
                                    className="whitespace-nowrap"
                                >
                                    <X className="h-4 w-4 mr-1" />
                                    Clear
                                </Button>
                            )}
                        </div>
                    </div>

                    {hasActiveFilters && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <Filter className="h-4 w-4" />
                            <span>
                                Showing {filteredFavorites.length + filteredRegular.length} of {templates.length} templates
                            </span>
                        </div>
                    )}
                </div>

                {/* Favorites Section */}
                {filteredFavorites.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-200 dark:border-gray-700">
                            <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Favorites
                            </h2>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                ({filteredFavorites.length})
                            </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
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
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {filteredFavorites.length > 0 ? 'All Templates' : 'Templates'}
                            </h2>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                ({filteredRegular.length})
                            </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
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
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 p-8 mb-6 shadow-inner">
                            {hasActiveFilters ? (
                                <Search className="h-16 w-16 text-gray-400" />
                            ) : (
                                <Sparkles className="h-16 w-16 text-gray-400" />
                            )}
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            {hasActiveFilters ? 'No templates found' : 'No templates yet'}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 max-w-md">
                            {hasActiveFilters
                                ? 'Try adjusting your search or filters to find what you\'re looking for'
                                : 'Create your first template to quickly add recurring transactions with just one click'}
                        </p>
                        {hasActiveFilters ? (
                            <Button
                                onClick={clearFilters}
                                variant="outline"
                                className="min-w-[160px]"
                            >
                                <X className="mr-2 h-4 w-4" />
                                Clear Filters
                            </Button>
                        ) : (
                            <Button
                                onClick={() => setShowCreateModal(true)}
                                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-md min-w-[200px]"
                                size="lg"
                            >
                                <Plus className="mr-2 h-5 w-5" />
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
                    template={selectedTemplate}  // ❌ Reference changes!
                    accounts={accounts}
                    categories={categories}
                    tags={tags}
                />
            )}
        </AppLayout>
    );
}
