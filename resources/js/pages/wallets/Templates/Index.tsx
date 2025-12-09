// resources/js/pages/wallets/Templates/Index.tsx
// VERSION: 2.0 - FIXED: No empty SelectItem values

import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Star, TrendingUp, TrendingDown, ArrowRightLeft } from 'lucide-react';
import CreateModal from './CreateModal';
import EditModal from './EditModal';
import TemplateCard from './components/TemplateCard';
import toast from 'react-hot-toast';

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
    const [filterType, setFilterType] = useState<string>('all'); // ✅ Changed from '' to 'all'

    // Separate favorites and regular templates
    const favoriteTemplates = templates.filter(t => t.is_favorite);
    const regularTemplates = templates.filter(t => !t.is_favorite);

    // ✅ FIXED: Apply search and filter
    const filterTemplates = (templatesList: Template[]) => {
        return templatesList.filter(template => {
            const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesType = filterType === 'all' || template.type === filterType; // ✅ Check for 'all'
            return matchesSearch && matchesType;
        });
    };

    const filteredFavorites = filterTemplates(favoriteTemplates);
    const filteredRegular = filterTemplates(regularTemplates);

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

    return (
        <AppLayout>
            <Head title="Transaction Templates" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Transaction Templates
                        </h1>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            {templates.length} template{templates.length !== 1 ? 's' : ''} • {favoriteTemplates.length} favorite{favoriteTemplates.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                    <Button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Create Template
                    </Button>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                            type="text"
                            placeholder="Search templates..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    {/* ✅ FIXED: Type filter without empty value */}
                    <div className="flex items-center gap-2">
                        <Select value={filterType} onValueChange={setFilterType}>
                            <SelectTrigger className="w-full sm:w-48">
                                <SelectValue placeholder="All types" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All types</SelectItem>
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

                        {/* Clear filter button */}
                        {filterType !== 'all' && (
                            <Button
                                onClick={() => setFilterType('all')}
                                variant="outline"
                                size="sm"
                            >
                                Clear
                            </Button>
                        )}
                    </div>
                </div>

                {/* Favorites Section */}
                {filteredFavorites.length > 0 && (
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Favorites
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
                    <div className="space-y-3">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            All Templates
                        </h2>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="rounded-full bg-gray-100 dark:bg-gray-800 p-6 mb-4">
                            <Star className="h-12 w-12 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            {searchQuery || filterType !== 'all' ? 'No templates found' : 'No templates yet'}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 max-w-md">
                            {searchQuery || filterType !== 'all'
                                ? 'Try adjusting your search or filters'
                                : 'Create your first template to quickly add recurring transactions'}
                        </p>
                        {!searchQuery && filterType === 'all' && (
                            <Button
                                onClick={() => setShowCreateModal(true)}
                                className="bg-green-600 hover:bg-green-700 text-white"
                            >
                                <Plus className="mr-2 h-4 w-4" />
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
