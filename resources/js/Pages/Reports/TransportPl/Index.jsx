import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { 
    Truck, DollarSign, TrendingDown, TrendingUp, 
    Filter, Briefcase, AlertTriangle 
} from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'NPR 0';
    const num = parseFloat(amount);
    if (Math.abs(num) >= 1000000) return `NPR ${(num / 1000000).toFixed(2)}M`;
    if (Math.abs(num) >= 1000) return `NPR ${(num / 1000).toFixed(1)}k`;
    return `NPR ${num.toLocaleString()}`;
};

export default function TransportPlIndex({ filters = {}, data }) {
    const [filterData, setFilterData] = useState({
        date_from: filters.date_from || new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
        date_to: filters.date_to || new Date().toISOString().split('T')[0],
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.transport-pl.index'), filterData, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleReset = () => {
        setFilterData({
            date_from: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
        });
        router.get(route('reports.transport-pl.index'));
    };

    const summaryCards = [
        {
            name: 'Total Operations',
            value: data?.summary?.total_operations || 0,
            icon: Briefcase,
            color: 'from-blue-500 to-blue-600',
        },
        {
            name: 'Total Revenue',
            value: formatCurrency(data?.summary?.total_revenue),
            icon: DollarSign,
            color: 'from-emerald-500 to-emerald-600',
        },
        {
            name: 'Total Cost',
            value: formatCurrency(data?.summary?.total_cost),
            icon: TrendingDown,
            color: 'from-red-500 to-red-600',
        },
        {
            name: 'Net Profit',
            value: formatCurrency(data?.summary?.net_profit),
            icon: data?.summary?.net_profit >= 0 ? TrendingUp : TrendingDown,
            color: data?.summary?.net_profit >= 0 ? 'from-purple-500 to-purple-600' : 'from-orange-500 to-orange-600',
        },
    ];

    return (
        <AppLayout title="Transport P&L Report">
            <Head title="Transport P&L Report" />
            <div className="space-y-3">
                
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Reports" 
                        subTitle="Transport P&L" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Transport P&L', href: route('reports.transport-pl.index') },
                        ]} 
                    />
                </div>

       
                <div className="card p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormInput 
                            label="From Date" 
                            name="date_from" 
                            type="date"
                            value={filterData.date_from} 
                            onChange={(v) => setFilterData({ ...filterData, date_from: v })} 
                        />
                        <FormInput 
                            label="To Date" 
                            name="date_to" 
                            type="date"
                            value={filterData.date_to} 
                            onChange={(v) => setFilterData({ ...filterData, date_to: v })} 
                        />
                        <div className="flex items-end gap-2">
                            <Button type="submit" variant="primary" className="flex-1 py-3">
                                <Filter className="w-4 h-4 mr-1.5" /> Apply
                            </Button>
                            <Button type="button" variant="secondary" className="py-3" onClick={handleReset}>
                                Reset
                            </Button>
                        </div>
                    </form>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {summaryCards.map((card, i) => {
                        const Icon = card.icon;
                        return (
                            <div key={i} className="card p-5 hover:shadow-lg transition-shadow">
                                <div className="flex items-center justify-between mb-3">
                                    <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color} shadow-lg`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{card.name}</p>
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{card.value}</h3>
                            </div>
                        );
                    })}
                </div>

                {/* Detailed Operations Table */}
                <div className="card overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                        <h3 className="text-lg font-bold flex items-center gap-2">
                            <Truck className="w-5 h-5 text-blue-500" /> Operation-wise Breakdown
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px]">
                            <thead className="bg-blue-50 dark:bg-blue-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th text-left">Type</th>
                                    <th className="table-th text-left">Reference</th>
                                    <th className="table-th text-left">Vehicle / Team</th>
                                    <th className="table-th text-left">Driver</th>
                                    <th className="table-th text-left">Date</th>
                                    <th className="table-th text-right">Revenue</th>
                                    <th className="table-th text-right">Fuel</th>
                                    <th className="table-th text-right">Maint.</th>
                                    <th className="table-th text-right">Expense</th>
                                    <th className="table-th text-right">Total Cost</th>
                                    <th className="table-th text-right">Profit</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {data?.operations && data.operations.length > 0 ? (
                                    data.operations.map((op, index) => (
                                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                            <td className="table-td">
                                                <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${
                                                    op.type === 'Trip' 
                                                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' 
                                                        : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                                                }`}>
                                                    {op.type === 'Trip' ? <Truck className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />}
                                                    {op.type}
                                                </span>
                                            </td>
                                            <td className="table-td font-mono text-sm font-semibold text-gray-900 dark:text-white">
                                                {op.reference}
                                            </td>
                                            <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                                {op.vehicle || 'N/A'}
                                            </td>
                                            <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                                {op.driver || 'N/A'}
                                            </td>
                                            <td className="table-td text-sm text-gray-500">
                                                {op.date ? new Date(op.date).toLocaleDateString() : 'N/A'}
                                            </td>
                                            <td className="table-td text-right font-semibold text-emerald-600 dark:text-emerald-400">
                                                {formatCurrency(op.revenue)}
                                            </td>
                                            <td className="table-td text-right text-sm text-gray-600 dark:text-gray-400">
                                                {formatCurrency(op.fuel_cost)}
                                            </td>
                                            <td className="table-td text-right text-sm text-gray-600 dark:text-gray-400">
                                                {formatCurrency(op.maint_cost)}
                                            </td>
                                            <td className="table-td text-right text-sm text-gray-600 dark:text-gray-400">
                                                {formatCurrency(op.expense_cost)}
                                            </td>
                                            <td className="table-td text-right font-semibold text-red-600 dark:text-red-400">
                                                {formatCurrency(op.total_cost)}
                                            </td>
                                            <td className={`table-td text-right font-bold ${
                                                op.profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                                            }`}>
                                                <div className="flex items-center justify-end gap-1">
                                                    {op.profit >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                                    {formatCurrency(op.profit)}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="11" className="px-4 py-12 text-center text-gray-500">
                                            <Truck className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                            <p className="text-sm">No transport operations found for the selected filters.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                            {data?.operations && data.operations.length > 0 && (
                                <tfoot className="bg-gray-50 dark:bg-slate-800 border-t-2 border-gray-300 dark:border-slate-600">
                                    <tr>
                                        <td colSpan="5" className="table-td text-right font-bold text-gray-900 dark:text-white">
                                            TOTAL
                                        </td>
                                        <td className="table-td text-right font-bold text-emerald-600 dark:text-emerald-400">
                                            {formatCurrency(data.summary?.total_revenue)}
                                        </td>
                                        <td className="table-td text-right font-bold text-gray-600 dark:text-gray-400">-</td>
                                        <td className="table-td text-right font-bold text-gray-600 dark:text-gray-400">-</td>
                                        <td className="table-td text-right font-bold text-gray-600 dark:text-gray-400">-</td>
                                        <td className="table-td text-right font-bold text-red-600 dark:text-red-400">
                                            {formatCurrency(data.summary?.total_cost)}
                                        </td>
                                        <td className={`table-td text-right font-bold text-lg ${
                                            data.summary?.net_profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                                        }`}>
                                            {formatCurrency(data.summary?.net_profit)}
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