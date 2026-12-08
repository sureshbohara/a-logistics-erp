import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Download, Filter, FileText, Eye, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

const formatCurrency = (amount) => {
    return `NPR ${parseFloat(amount || 0).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};

export default function CustomerStatementIndex({ filters = {}, statement, customers }) {
    const [filterData, setFilterData] = useState({
        customer_id: filters.customer_id || '',
        date_from: filters.date_from || new Date().toISOString().split('T')[0].slice(0, 8) + '01',
        date_to: filters.date_to || new Date().toISOString().split('T')[0],
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.customer-statement.index'), filterData, { 
            preserveState: true, 
            preserveScroll: true 
        });
    };

    const handleExport = () => {
        const params = new URLSearchParams(filterData).toString();
        window.location.href = `${route('reports.customer-statement.export')}?${params}`;
    };

    const handlePdf = () => {
        if (!filterData.customer_id) return;
        const params = new URLSearchParams({
            date_from: filterData.date_from,
            date_to: filterData.date_to,
        }).toString();
        window.location.href = `${route('reports.customer-statement.pdf', filterData.customer_id)}?${params}`;
    };

    const summary = statement?.summary || {};
    const transactions = statement?.transactions || [];
    const aging = statement?.aging || {};

    return (
        <AppLayout title="Customer Statement">
            <Head title="Customer Statement" />
            
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Reports" 
                        subTitle="Customer Statement" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Customer Statement', href: route('reports.customer-statement.index') },
                        ]} 
                    />
                    <div className="flex gap-2">
                        <Button variant="outline" size="md" onClick={handleExport} disabled={!statement}>
                            <Download className="w-4 h-4 mr-1.5" /> Export CSV
                        </Button>
                        <Button variant="primary" size="md" onClick={handlePdf} disabled={!statement}>
                            <FileText className="w-4 h-4 mr-1.5" /> Download PDF
                        </Button>
                    </div>
                </div>

 
                <div className="card p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <FormInput 
                            label="Customer" 
                            name="customer_id" 
                            type="select"
                            value={filterData.customer_id} 
                            onChange={(v) => setFilterData({ ...filterData, customer_id: v })} 
                            options={[{ value: '', label: '— Select Customer —' }, ...customers]}
                            required
                        />
                        <FormInput 
                            label="From Date" 
                            name="date_from" 
                            type="date"
                            value={filterData.date_from} 
                            onChange={(v) => setFilterData({ ...filterData, date_from: v })} 
                            required
                        />
                        <FormInput 
                            label="To Date" 
                            name="date_to" 
                            type="date"
                            value={filterData.date_to} 
                            onChange={(v) => setFilterData({ ...filterData, date_to: v })} 
                            required
                        />
                        <Button type="submit" variant="primary" className="w-full py-3">
                            <Filter className="w-4 h-4 mr-1.5" /> Generate Statement
                        </Button>
                    </form>
                </div>

                {statement && (
                    <>
                        {/* Customer Info & Summary */}
                        <div className="card p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">{statement.customer.company_name}</h2>
                                    <p className="text-sm text-gray-500">{statement.customer.customer_code}</p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        Statement Period: {statement.date_range.from} to {statement.date_range.to}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-500">Closing Balance</p>
                                    <p className={`text-2xl font-bold ${summary.closing_balance >= 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                        {formatCurrency(summary.closing_balance)}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-slate-700">
                                <div>
                                    <p className="text-xs text-gray-500">Opening Balance</p>
                                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{formatCurrency(summary.opening_balance)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Total Invoices</p>
                                    <p className="text-lg font-semibold text-red-600">{formatCurrency(summary.total_invoices)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Total Payments</p>
                                    <p className="text-lg font-semibold text-emerald-600">{formatCurrency(summary.total_payments)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Aging Analysis */}
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Aging Analysis</h3>
                            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                                    <p className="text-xs text-emerald-600 uppercase font-semibold">Current</p>
                                    <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">{formatCurrency(aging.current)}</p>
                                </div>
                                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                                    <p className="text-xs text-blue-600 uppercase font-semibold">1-30 Days</p>
                                    <p className="text-lg font-bold text-blue-700 dark:text-blue-400">{formatCurrency(aging.days_30)}</p>
                                </div>
                                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                                    <p className="text-xs text-amber-600 uppercase font-semibold">31-60 Days</p>
                                    <p className="text-lg font-bold text-amber-700 dark:text-amber-400">{formatCurrency(aging.days_60)}</p>
                                </div>
                                <div className="p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
                                    <p className="text-xs text-orange-600 uppercase font-semibold">61-90 Days</p>
                                    <p className="text-lg font-bold text-orange-700 dark:text-orange-400">{formatCurrency(aging.days_90)}</p>
                                </div>
                                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                                    <p className="text-xs text-red-600 uppercase font-semibold">90+ Days</p>
                                    <p className="text-lg font-bold text-red-700 dark:text-red-400">{formatCurrency(aging.over_90)}</p>
                                </div>
                                <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
                                    <p className="text-xs text-purple-600 uppercase font-semibold">Total</p>
                                    <p className="text-lg font-bold text-purple-700 dark:text-purple-400">{formatCurrency(aging.total)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Transactions Table */}
                        <div className="card overflow-hidden">
                            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800">
                                <h3 className="text-lg font-semibold text-blue-700 dark:text-blue-400">Transaction History</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-slate-700/40">
                                        <tr>
                                            <th className="table-th text-left">Date</th>
                                            <th className="table-th text-left">Type</th>
                                            <th className="table-th text-left">Reference</th>
                                            <th className="table-th text-right">Debit</th>
                                            <th className="table-th text-right">Credit</th>
                                            <th className="table-th text-right">Balance</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {/* Opening Balance Row */}
                                        <tr className="bg-gray-50 dark:bg-slate-800/50">
                                            <td className="table-td text-sm font-semibold" colSpan="5">Opening Balance</td>
                                            <td className="table-td text-right font-bold text-gray-900 dark:text-white">
                                                {formatCurrency(summary.opening_balance)}
                                            </td>
                                        </tr>

                                        {transactions.length > 0 ? (
                                            transactions.map((tx, i) => (
                                                <tr key={i} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                                    <td className="table-td text-sm">{tx.date}</td>
                                                    <td className="table-td">
                                                        <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                                                            tx.type === 'invoice' 
                                                                ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' 
                                                                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                                                        }`}>
                                                            {tx.type}
                                                        </span>
                                                    </td>
                                                    <td className="table-td text-sm font-mono">{tx.reference}</td>
                                                    <td className="table-td text-right text-sm font-semibold text-red-600">
                                                        {tx.debit > 0 ? formatCurrency(tx.debit) : '—'}
                                                    </td>
                                                    <td className="table-td text-right text-sm font-semibold text-emerald-600">
                                                        {tx.credit > 0 ? formatCurrency(tx.credit) : '—'}
                                                    </td>
                                                    <td className="table-td text-right text-sm font-bold">{formatCurrency(tx.balance)}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                                                    No transactions found for this period.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                    <tfoot className="bg-blue-50 dark:bg-blue-900/20 border-t-2 border-blue-200 dark:border-blue-800">
                                        <tr>
                                            <td colSpan="3" className="table-td text-right font-bold text-gray-900 dark:text-white">CLOSING BALANCE</td>
                                            <td className="table-td text-right font-bold text-red-600">{formatCurrency(summary.total_invoices)}</td>
                                            <td className="table-td text-right font-bold text-emerald-600">{formatCurrency(summary.total_payments)}</td>
                                            <td className={`table-td text-right font-bold text-lg ${summary.closing_balance >= 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                                {formatCurrency(summary.closing_balance)}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    );
}