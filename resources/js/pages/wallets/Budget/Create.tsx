import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/app-layout';
import { ArrowLeft, Save, X, AlertCircle, DollarSign, Calendar, Bell, BellOff } from 'lucide-react';
import { MultiSelect, MultiSelectOption } from '@/pages/wallets/Records/components/UI/multi-select';

interface Category {
  id: number;
  name: string;
  category_icon: string;
  color: string;
  subcategories?: Subcategory[];
}

interface Subcategory {
  id: number;
  name: string;
  subcat_icon: string;
  color: string;
}

interface Account {
  id: number;
  name: string;
  icon: string;
  color: string;
}

interface Tag {
  id: number;
  name: string;
  icon: string;
  color: string;
}

interface Props {
  auth: any;
  categories: Category[];
  accounts: Account[];
  tags: Tag[];
  budget?: {
    id: number;
    name: string;
    amount: number;
    period: string;
    start_date: string;
    end_date: string;
    category_ids: number[];
    subcategory_ids: number[];
    tag_ids: number[];
    account_ids: number[];
    overspent_alert: boolean;
    risk_alert: boolean;
    alert_threshold: number;
  };
}

export default function Create({ auth, categories = [], accounts = [], tags = [], budget }: Props) {
  const isEditing = !!budget;

  const { data, setData, post, put, processing, errors } = useForm({
    name: budget?.name || '',
    amount: budget?.amount || '',
    period: budget?.period || 'monthly',
    start_date: budget?.start_date || '',
    end_date: budget?.end_date || '',
    category_ids: budget?.category_ids || [],
    subcategory_ids: budget?.subcategory_ids || [],
    tag_ids: budget?.tag_ids || [],
    account_ids: budget?.account_ids || [],
    overspent_alert: budget?.overspent_alert ?? true,
    risk_alert: budget?.risk_alert ?? true,
    alert_threshold: budget?.alert_threshold || 80,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isEditing) {
      put(`/wallet/budgets/${budget.id}`);
    } else {
      post('/wallet/budgets');
    }
  };

  const handleCancel = () => {
    router.visit('/wallet/budgets');
  };

  // Build category + subcategory options (like Filter)
  const categorySubcategoryOptions: MultiSelectOption[] = [];
  const sortedCategories = [...categories].sort((a, b) => a.name.localeCompare(b.name));

  sortedCategories.forEach((cat) => {
    // Label
    categorySubcategoryOptions.push({
      value: `label_${cat.id}`,
      label: cat.name,
      color: cat.color,
      isLabel: true,
    });

    // Category
    categorySubcategoryOptions.push({
      value: `cat_${cat.id}`,
      label: cat.name,
      icon: cat.category_icon,
      color: cat.color,
      isCategory: true,
    });

    // Subcategories
    if (cat.subcategories && cat.subcategories.length > 0) {
      const sortedSubcategories = [...cat.subcategories].sort((a, b) => a.name.localeCompare(b.name));
      sortedSubcategories.forEach(sub => {
        categorySubcategoryOptions.push({
          value: `sub_${sub.id}`,
          label: sub.name,
          icon: sub.subcat_icon,
          color: sub.color,
          isSubcategory: true,
        });
      });
    }
  });

  // Account options
  const accountOptions: MultiSelectOption[] = accounts.map(acc => ({
    value: Number(acc.id),
    label: acc.name,
    icon: acc.icon,
    color: acc.color,
  }));

  // Tag options
  const tagOptions: MultiSelectOption[] = tags.map(tag => ({
    value: Number(tag.id),
    label: tag.name,
    icon: tag.icon,
    color: tag.color,
  }));

  return (
    <AuthenticatedLayout user={auth.user}>
      <Head title={isEditing ? 'Edit Budget' : 'Create Budget'} />

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center gap-4">
              <Link
                href="/wallet/budgets"
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {isEditing ? 'Edit Budget' : 'Create New Budget'}
                </h1>
                <p className="text-gray-600 mt-1">
                  {isEditing ? 'Update your budget details' : 'Set up a new budget to track your spending'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>

              <div className="space-y-6">
                {/* Budget Name */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Budget Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    placeholder="e.g., Monthly Groceries"
                    required
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Amount */}
                <div>
                  <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                    Budget Amount (৳) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      id="amount"
                      value={data.amount}
                      onChange={(e) => setData('amount', e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      placeholder="15000"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  {errors.amount && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.amount}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Period Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Period Settings</h2>

              <div className="space-y-6">
                {/* Period */}
                <div>
                  <label htmlFor="period" className="block text-sm font-medium text-gray-700 mb-2">
                    Period <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="period"
                    value={data.period}
                    onChange={(e) => setData('period', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    required
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly (Saturday - Friday)</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                    <option value="one-time">One-Time (Custom Dates)</option>
                  </select>
                  {errors.period && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.period}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-gray-500">
                    {data.period === 'daily' && 'Budget resets every day'}
                    {data.period === 'weekly' && 'Budget runs from Saturday to Friday'}
                    {data.period === 'monthly' && 'Budget resets on the 1st of each month'}
                    {data.period === 'yearly' && 'Budget resets on January 1st'}
                    {data.period === 'one-time' && 'Set custom start and end dates'}
                  </p>
                </div>

                {/* Date Range (only for one-time) */}
                {data.period === 'one-time' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                    <div>
                      <label htmlFor="start_date" className="block text-sm font-medium text-gray-700 mb-2">
                        Start Date <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="date"
                          id="start_date"
                          value={data.start_date}
                          onChange={(e) => setData('start_date', e.target.value)}
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                          required
                        />
                      </div>
                      {errors.start_date && (
                        <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors.start_date}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="end_date" className="block text-sm font-medium text-gray-700 mb-2">
                        End Date <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="date"
                          id="end_date"
                          value={data.end_date}
                          onChange={(e) => setData('end_date', e.target.value)}
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                          required
                        />
                      </div>
                      {errors.end_date && (
                        <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors.end_date}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Filters Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Track Specific Items</h2>
              <p className="text-sm text-gray-500 mb-4">Leave empty to track all</p>

              <div className="space-y-6">
                {/* Categories & Subcategories */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categories & Subcategories
                  </label>
                  <MultiSelect
                    options={categorySubcategoryOptions}
                    selected={[
                      ...data.category_ids.map(id => `cat_${id}`),
                      ...data.subcategory_ids.map(id => `sub_${id}`)
                    ]}
                    onChange={(values) => {
                      const categoryIds: number[] = [];
                      const subcategoryIds: number[] = [];

                      values.forEach(val => {
                        const strVal = String(val);
                        if (strVal.startsWith('cat_')) {
                          const id = Number(strVal.replace('cat_', ''));
                          if (!isNaN(id)) categoryIds.push(id);
                        } else if (strVal.startsWith('sub_')) {
                          const id = Number(strVal.replace('sub_', ''));
                          if (!isNaN(id)) subcategoryIds.push(id);
                        }
                      });

                      setData({
                        ...data,
                        category_ids: categoryIds,
                        subcategory_ids: subcategoryIds
                      });
                    }}
                    placeholder="All categories (default)"
                  />
                  <p className="mt-2 text-sm text-gray-500">
                    Leave empty to track expenses from all categories
                  </p>
                </div>

                {/* Accounts */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Accounts
                  </label>
                  <MultiSelect
                    options={accountOptions}
                    selected={data.account_ids}
                    onChange={(values) => setData('account_ids', values as number[])}
                    placeholder="All accounts (default)"
                  />
                  <p className="mt-2 text-sm text-gray-500">
                    Leave empty to track expenses from all accounts
                  </p>
                </div>

                {/* Tags */}
                {tagOptions.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tags
                    </label>
                    <MultiSelect
                      options={tagOptions}
                      selected={data.tag_ids}
                      onChange={(values) => setData('tag_ids', values as number[])}
                      placeholder="All tags (default)"
                    />
                    <p className="mt-2 text-sm text-gray-500">
                      Leave empty to track expenses with any tags
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Notifications Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Notification Settings</h2>

              <div className="space-y-6">
                {/* Alert Toggles */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {data.overspent_alert ? (
                        <Bell className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <BellOff className="w-5 h-5 text-gray-400" />
                      )}
                      <div>
                        <p className="font-medium text-gray-900">Budget Overspent Alert</p>
                        <p className="text-sm text-gray-500">Get notified when budget is exceeded</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setData('overspent_alert', !data.overspent_alert)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        data.overspent_alert ? 'bg-primary' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          data.overspent_alert ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {data.risk_alert ? (
                        <Bell className="w-5 h-5 text-orange-600" />
                      ) : (
                        <BellOff className="w-5 h-5 text-gray-400" />
                      )}
                      <div>
                        <p className="font-medium text-gray-900">Risk of Overspending Alert</p>
                        <p className="text-sm text-gray-500">Get notified when approaching threshold</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setData('risk_alert', !data.risk_alert)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        data.risk_alert ? 'bg-orange-600' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          data.risk_alert ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Alert Threshold */}
                <div>
                  <label htmlFor="alert_threshold" className="block text-sm font-medium text-gray-700 mb-2">
                    Alert Threshold (%)
                  </label>
                  <input
                    type="number"
                    id="alert_threshold"
                    value={data.alert_threshold}
                    onChange={(e) => setData('alert_threshold', Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    placeholder="80"
                    min="0"
                    max="100"
                  />
                  <p className="mt-2 text-sm text-gray-500">
                    You'll be alerted when spending reaches {data.alert_threshold}% of your budget
                  </p>
                  {errors.alert_threshold && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.alert_threshold}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-6">
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center gap-2 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={processing}
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                disabled={processing}
              >
                <Save className="w-4 h-4" />
                {processing ? 'Saving...' : isEditing ? 'Update Budget' : 'Create Budget'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
