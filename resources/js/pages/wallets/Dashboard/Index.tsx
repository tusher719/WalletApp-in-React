import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/app-layout';
import {
  TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight,
  CreditCard, DollarSign, PiggyBank, Calendar, ArrowRight
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Account {
  id: number;
  name: string;
  account_type: string;
  amount: number;
  currency: string;
  color: string;
  icon: string;
  slug: string;
}

interface Transaction {
  id: number;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  transaction_date: string;
  note?: string;
  account: { name: string; icon: string; color: string };
  category: { name: string; category_icon: string; color: string };
  subcategory?: { name: string };
}

interface CategoryData {
  id: number;
  name: string;
  icon: string;
  color: string;
  total: number;
  count: number;
  percentage: number;
}

interface DailyTrend {
  date: string;
  label: string;
  amount: number;
}

interface Props {
  auth: any;
  summary: {
    total_balance: number;
    current_month_income: number;
    current_month_expense: number;
    current_month_savings: number;
    income_change: number;
    expense_change: number;
    total_transactions: number;
    avg_daily_expense: number;
  };
  accounts: Account[];
  recentTransactions: Transaction[];
  topCategories: CategoryData[];
  dailyTrend: DailyTrend[];
  accountTypeDistribution: Array<{ type: string; total: number; count: number; percentage: number }>;
  currentMonth: string;
}

export default function DashboardIndex({
  auth,
  summary,
  accounts,
  recentTransactions,
  topCategories,
  dailyTrend,
  accountTypeDistribution,
  currentMonth
}: Props) {

  const formatCurrency = (amount: number) => {
    return `৳${amount.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getChangeIndicator = (change: number) => {
    if (change > 0) return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (change < 0) return <TrendingDown className="w-4 h-4 text-red-600" />;
    return null;
  };

  const getTypeStyles = (type: string) => {
    const styles = {
      income: 'text-green-600 bg-green-50',
      expense: 'text-red-600 bg-red-50',
      transfer: 'text-blue-600 bg-blue-50',
    };
    return styles[type as keyof typeof styles] || 'text-gray-600 bg-gray-50';
  };

  return (
    <AuthenticatedLayout user={auth.user}>
      <Head title="Dashboard" />

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Wallet Dashboard</h1>
                <p className="text-gray-600 mt-1">Financial overview for {currentMonth}</p>
              </div>
              <Link
                href="/wallet/records"
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <DollarSign className="w-4 h-4" />
                View All Transactions
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Balance */}
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl p-6 text-white shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <Wallet className="w-8 h-8 opacity-80" />
              </div>
              <p className="text-indigo-100 text-sm font-medium">Total Balance</p>
              <p className="text-3xl font-bold mt-2">{formatCurrency(summary.total_balance)}</p>
              <p className="text-xs text-indigo-200 mt-2">{accounts.length} Active Accounts</p>
            </div>

            {/* Income */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                  <ArrowUpRight className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {getChangeIndicator(summary.income_change)}
                  <span className={summary.income_change >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                    {Math.abs(summary.income_change)}%
                  </span>
                </div>
              </div>
              <p className="text-gray-600 text-sm">Income This Month</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(summary.current_month_income)}</p>
            </div>

            {/* Expense */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
                  <ArrowDownRight className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {getChangeIndicator(summary.expense_change)}
                  <span className={summary.expense_change >= 0 ? 'text-red-600 font-medium' : 'text-green-600 font-medium'}>
                    {Math.abs(summary.expense_change)}%
                  </span>
                </div>
              </div>
              <p className="text-gray-600 text-sm">Expenses This Month</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(summary.current_month_expense)}</p>
            </div>

            {/* Savings */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
                  <PiggyBank className="w-5 h-5 text-indigo-600" />
                </div>
              </div>
              <p className="text-gray-600 text-sm">Net Savings</p>
              <p className={`text-2xl font-bold mt-1 ${summary.current_month_savings >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(summary.current_month_savings)}
              </p>
              <p className="text-xs text-gray-500 mt-2">Income - Expenses</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Daily Expense Trend */}
            <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Daily Expense Trend</h3>
                <span className="text-sm text-gray-500">Last 30 Days</span>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={dailyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: '#6B7280' }}
                    tickMargin={8}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#6B7280' }}
                    tickFormatter={(value) => `৳${value}`}
                  />
                  <Tooltip
                    formatter={(value: number) => [formatCurrency(value), 'Expense']}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#EF4444"
                    strokeWidth={2}
                    dot={{ fill: '#EF4444', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600 text-sm font-medium">Total Transactions</span>
                  <span className="font-bold text-gray-900 text-lg">{summary.total_transactions}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600 text-sm font-medium">Avg Daily Expense</span>
                  <span className="font-bold text-gray-900 text-lg">{formatCurrency(summary.avg_daily_expense)}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600 text-sm font-medium">Active Accounts</span>
                  <span className="font-bold text-gray-900 text-lg">{accounts.length}</span>
                </div>

                <Link
                  href="/wallet/budgets"
                  className="block w-full mt-4 px-4 py-3 bg-indigo-50 text-indigo-600 text-center rounded-lg hover:bg-indigo-100 transition-colors font-medium"
                >
                  Manage Budgets
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Top Spending Categories */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Top Spending Categories</h3>
                <span className="text-sm text-gray-500">This Month</span>
              </div>

              {topCategories.length > 0 ? (
                <div className="space-y-4">
                  {topCategories.map((category) => (
                    <div key={category.id} className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${category.color}20` }}
                      >
                        <span className="text-xl">{category.icon || '💰'}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900 truncate">{category.name}</span>
                          <span className="text-sm font-semibold text-gray-700 ml-2">
                            {formatCurrency(category.total)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${category.percentage}%`,
                                backgroundColor: category.color
                              }}
                            />
                          </div>
                          <span className="text-xs font-medium text-gray-500 w-12 text-right">
                            {category.percentage}%
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{category.count} transactions</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-sm">No expenses this month</p>
                </div>
              )}
            </div>

            {/* Recent Transactions */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
                <Link
                  href="/wallet/records"
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
                >
                  View All
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {recentTransactions.length > 0 ? (
                <div className="space-y-2">
                  {recentTransactions.slice(0, 6).map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getTypeStyles(transaction.type)}`}>
                        {transaction.type === 'income' && <ArrowUpRight className="w-5 h-5" />}
                        {transaction.type === 'expense' && <ArrowDownRight className="w-5 h-5" />}
                        {transaction.type === 'transfer' && <DollarSign className="w-5 h-5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{transaction.category.name}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-2">
                          <Calendar className="w-3 h-3" />
                          {formatDate(transaction.transaction_date)}
                        </p>
                      </div>
                      <span className={`font-semibold whitespace-nowrap ${
                        transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-sm">No recent transactions</p>
                </div>
              )}
            </div>
          </div>

          {/* Accounts Overview */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Accounts Overview</h3>
              <Link
                href="/account/index"
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
              >
                Manage Accounts
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {accounts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {accounts.map((account) => (
                  <Link
                    key={account.id}
                    href={`/account/activity/${account.slug}`}
                    className="p-5 border border-gray-200 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all group"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${account.color}20` }}
                      >
                        <CreditCard className="w-6 h-6" style={{ color: account.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
                          {account.name}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">{account.account_type}</p>
                      </div>
                    </div>
                    <p className="text-xl font-bold text-gray-900">{formatCurrency(account.amount)}</p>
                    <p className="text-xs text-gray-500 mt-1">{account.currency}</p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p className="text-sm">No active accounts</p>
                <Link
                  href="/account/index"
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-medium mt-2 inline-block"
                >
                  Create Your First Account
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
