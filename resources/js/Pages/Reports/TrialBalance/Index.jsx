import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Download, Filter, Scale, AlertCircle, CheckCircle2 } from 'lucide-react';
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

export default function TrialBalanceIndex({ filters = {}, data }) {
    const [filterData, setFilterData] = useState({
        date_from: filters.date_from || new Date().toISOString().split('T')[0].slice(0, 8) + '01',
        date_to: filters.date_to || new Date().toISOString().split('T')[0],
        show_zero_balances: filters.show_zero_balances || false,
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.trial-balance.index'), filterData, { 
            preserveState: true, 
            preserveScroll: true 
        });
    };

    const handleExport = () => {
        const params = new URLSearchParams(filterData).toString();
        window.location.href = `${route('reports.trial-balance.export')}?${params}`;
    };

    const summary = data?.summary || {
        total_opening_debit: 0, total_opening_credit: 0,
        total_period_debit: 0, total_period_credit: 0,
        total_closing_debit: 0, total_closing_credit: 0,
    };

    const accounts = data?.accounts || [];
    

    const isBalanced = Math.abs(summary.total_closing_debit - summary.total_closing_credit) < 0.01;

    return (
        <AppLayout title="Trial Balance Report">
            <Head title="Trial Balance" />
            
            <div className="space-y-3">
               
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Reports" 
                        subTitle="Trial Balance" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Trial Balance', href: route('reports.trial-balance.index') },
                        ]} 
                    />
                    <Button variant="secondary" size="md" onClick={handleExport}>
                        <Download className="w-4 h-4 mr-1.5" /> Export CSV
                    </Button>
                </div>

              
                <div className="card p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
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
                        <div className="flex items-center h-10 mb-1">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                                <input 
                                    type="checkbox" 
                                    checked={filterData.show_zero_balances || false}
                                    onChange={(e) => setFilterData({ ...filterData, show_zero_balances: e.target.checked })}
                                    className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 dark:bg-slate-800 dark:border-slate-600"
                                />
                                <span className="text-sm text-gray-700 dark:text-gray-300">
                                    Show Zero Balances
                                </span>
                            </label>
                        </div>
                        <Button type="submit" variant="primary" className="w-full py-2.5">
                            <Filter className="w-4 h-4 mr-1.5" /> Apply Filters
                        </Button>
                    </form>
                </div>

           
                <div className={`card p-4 flex items-center gap-3 ${isBalanced ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'}`}>
                    {isBalanced ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                    ) : (
                        <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                    )}
                    <div>
                        <h3 className={`font-bold ${isBalanced ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                            {isBalanced ? 'Trial Balance is MATCHED ✅' : 'Trial Balance is NOT MATCHED ❌'}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            Difference: {formatCurrency(Math.abs(summary.total_closing_debit - summary.total_closing_credit))}
                        </p>
                    </div>
                </div>

      
                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px]">
                            <thead className="bg-blue-50 dark:bg-blue-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th text-left" rowSpan={2}>Account</th>
                                    <th className="table-th text-right" colSpan={2}>Opening Balance</th>
                                    <th className="table-th text-right" colSpan={2}>Period Movement</th>
                                    <th className="table-th text-right" colSpan={2}>Closing Balance</th>
                                </tr>
                                <tr className="text-xs">
                                    <th className="table-th text-right">Debit</th>
                                    <th className="table-th text-right">Credit</th>
                                    <th className="table-th text-right">Debit</th>
                                    <th className="table-th text-right">Credit</th>
                                    <th className="table-th text-right">Debit</th>
                                    <th className="table-th text-right">Credit</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {accounts.length > 0 ? (
                                    accounts.map((acc, index) => (
                                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                            <td className="table-td">
                                                <span className="font-mono text-xs text-gray-500 mr-2">{acc.account_code}</span>
                                                <span className="font-medium text-gray-900 dark:text-white">{acc.account_name}</span>
                                            </td>
                                            <td className="table-td text-right text-sm">{acc.opening_debit > 0 ? formatCurrency(acc.opening_debit) : '—'}</td>
                                            <td className="table-td text-right text-sm">{acc.opening_credit > 0 ? formatCurrency(acc.opening_credit) : '—'}</td>
                                            <td className="table-td text-right text-sm">{acc.period_debit > 0 ? formatCurrency(acc.period_debit) : '—'}</td>
                                            <td className="table-td text-right text-sm">{acc.period_credit > 0 ? formatCurrency(acc.period_credit) : '—'}</td>
                                            <td className="table-td text-right text-sm font-semibold text-emerald-600">{acc.closing_debit > 0 ? formatCurrency(acc.closing_debit) : '—'}</td>
                                            <td className="table-td text-right text-sm font-semibold text-red-600">{acc.closing_credit > 0 ? formatCurrency(acc.closing_credit) : '—'}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-12 text-center text-gray-500">
                                            <Scale className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                            <p>No accounts found for the selected filters.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                            
                 
                            {accounts.length > 0 && (
                                <tfoot className="bg-blue-50 dark:bg-blue-900/20 border-t-2 border-blue-200 dark:border-blue-800">
                                    <tr>
                                        <td className="table-td text-right font-bold text-gray-900 dark:text-white">TOTALS</td>
                                        <td className="table-td text-right font-bold text-gray-900 dark:text-white">{formatCurrency(summary.total_opening_debit)}</td>
                                        <td className="table-td text-right font-bold text-gray-900 dark:text-white">{formatCurrency(summary.total_opening_credit)}</td>
                                        <td className="table-td text-right font-bold text-gray-900 dark:text-white">{formatCurrency(summary.total_period_debit)}</td>
                                        <td className="table-td text-right font-bold text-gray-900 dark:text-white">{formatCurrency(summary.total_period_credit)}</td>
                                        <td className={`table-td text-right font-bold text-lg ${isBalanced ? 'text-emerald-600' : 'text-red-600'}`}>
                                            {formatCurrency(summary.total_closing_debit)}
                                        </td>
                                        <td className={`table-td text-right font-bold text-lg ${isBalanced ? 'text-emerald-600' : 'text-red-600'}`}>
                                            {formatCurrency(summary.total_closing_credit)}
                                        </td>
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}