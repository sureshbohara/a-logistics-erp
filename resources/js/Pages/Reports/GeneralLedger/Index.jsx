import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { 
    Download, 
    Filter, 
    TrendingUp, 
    TrendingDown, 
    Wallet,
    Calendar
} from 'lucide-react';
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

export default function GeneralLedgerIndex({ filters = {}, data, accounts }) {
    const [filterData, setFilterData] = useState({
        date_from: filters.date_from || new Date().toISOString().split('T')[0].slice(0, 8) + '01',
        date_to: filters.date_to || new Date().toISOString().split('T')[0],
        account_id: filters.account_id || '',
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.general-ledger.index'), filterData, { 
            preserveState: true, 
            preserveScroll: true 
        });
    };

    const handleExport = () => {
        const params = new URLSearchParams(filterData).toString();
        window.location.href = `${route('reports.general-ledger.export')}?${params}`;
    };

    const summary = data?.summary || {
        opening_balance: 0,
        total_debit: 0,
        total_credit: 0,
        closing_balance: 0,
    };

    const transactions = data?.transactions || [];

    return (
        <AppLayout title="General Ledger Report">
            <Head title="General Ledger" />
            
            <div className="space-y-3">
       
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Reports" 
                        subTitle="General Ledger" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'General Ledger', href: route('reports.general-ledger.index') },
                        ]} 
                    />
                    <Button variant="secondary" size="md" onClick={handleExport}>
                        <Download className="w-4 h-4 mr-1.5" /> Export CSV
                    </Button>
                </div>

         
                <div className="card p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                        <FormInput 
                            label="Account (Optional)" 
                            name="account_id" 
                            type="select"
                            value={filterData.account_id} 
                            onChange={(v) => setFilterData({ ...filterData, account_id: v })} 
                            options={[{ value: '', label: 'All Accounts' }, ...accounts]}
                        />
                        <div className="flex items-end">
                            <Button type="submit" variant="primary" className="w-full py-2.5">
                                <Filter className="w-4 h-4 mr-1.5" /> Apply Filters
                            </Button>
                        </div>
                    </form>
                </div>

             
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="card p-5 border-l-4 border-blue-500">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                <Wallet className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Opening Balance</p>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {formatCurrency(summary.opening_balance)}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className="card p-5 border-l-4 border-emerald-500">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                                <TrendingUp className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Total Debit</p>
                                <h3 className="text-xl font-bold text-emerald-600">
                                    {formatCurrency(summary.total_debit)}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className="card p-5 border-l-4 border-red-500">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                                <TrendingDown className="w-5 h-5 text-red-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Total Credit</p>
                                <h3 className="text-xl font-bold text-red-600">
                                    {formatCurrency(summary.total_credit)}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className="card p-5 border-l-4 border-purple-500">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                                <Wallet className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Closing Balance</p>
                                <h3 className={`text-xl font-bold ${summary.closing_balance >= 0 ? 'text-purple-600' : 'text-red-600'}`}>
                                    {formatCurrency(summary.closing_balance)}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>

           
                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th text-left">Date</th>
                                    <th className="table-th text-left">Entry #</th>
                                    <th className="table-th text-left">Description</th>
                                    <th className="table-th text-left">Account</th>
                                    <th className="table-th text-right">Debit</th>
                                    <th className="table-th text-right">Credit</th>
                                    <th className="table-th text-right">Balance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {transactions.length > 0 ? (
                                    transactions.map((tx, index) => (
                                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                            <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                {tx.date}
                                            </td>
                                            <td className="table-td text-sm font-mono text-gray-900 dark:text-white">
                                                {tx.entry_number}
                                            </td>
                                            <td className="table-td text-sm text-gray-700 dark:text-gray-200 max-w-xs truncate">
                                                {tx.description}
                                            </td>
                                            <td className="table-td text-sm">
                                                <span className="font-medium text-gray-900 dark:text-white">
                                                    {tx.account_code}
                                                </span>
                                                <span className="block text-xs text-gray-500">
                                                    {tx.account_name}
                                                </span>
                                            </td>
                                            <td className="table-td text-right text-sm font-medium text-emerald-600">
                                                {tx.debit > 0 ? formatCurrency(tx.debit) : '—'}
                                            </td>
                                            <td className="table-td text-right text-sm font-medium text-red-600">
                                                {tx.credit > 0 ? formatCurrency(tx.credit) : '—'}
                                            </td>
                                            <td className={`table-td text-right text-sm font-bold ${tx.balance >= 0 ? 'text-gray-900 dark:text-white' : 'text-red-600'}`}>
                                                {formatCurrency(tx.balance)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-12 text-center text-gray-500">
                                            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                            <p>No transactions found for the selected filters.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                            
                         
                            {transactions.length > 0 && (
                                <tfoot className="bg-gray-50 dark:bg-slate-800 border-t-2 border-gray-300 dark:border-slate-600">
                                    <tr>
                                        <td colSpan="4" className="table-td text-right font-bold text-gray-900 dark:text-white">
                                            TOTALS
                                        </td>
                                        <td className="table-td text-right font-bold text-emerald-600">
                                            {formatCurrency(summary.total_debit)}
                                        </td>
                                        <td className="table-td text-right font-bold text-red-600">
                                            {formatCurrency(summary.total_credit)}
                                        </td>
                                        <td className="table-td text-right font-bold text-purple-600">
                                            {formatCurrency(summary.closing_balance)}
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