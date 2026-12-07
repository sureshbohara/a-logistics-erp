import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { 
    TrendingUp, TrendingDown, DollarSign, Briefcase, 
    BarChart3, Download, Filter, Target, AlertCircle,
    CheckCircle2, XCircle
} from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';
import { formatNumber } from '@/Utils/date';

const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return 'NPR 0';
    const num = parseFloat(amount);
    if (Math.abs(num) >= 1000000) return `NPR ${(num / 1000000).toFixed(2)}M`;
    if (Math.abs(num) >= 1000) return `NPR ${(num / 1000).toFixed(1)}k`;
    return `NPR ${num.toLocaleString()}`;
};

export default function JobProfitabilityIndex({ 
    filters = {}, summary, jobs = [], monthlyTrend = [],
    customers = [], statuses = []
}) {
    const [filterData, setFilterData] = useState({
        date_from: filters.date_from || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        date_to: filters.date_to || new Date().toISOString().split('T')[0],
        customer_id: filters.customer_id || '',
        status: filters.status || '',
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.job-profitability.index'), filterData, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleExport = () => {
        const params = new URLSearchParams(filterData).toString();
        window.location.href = `${route('reports.job-profitability.export')}?${params}`;
    };

    const handleReset = () => {
        setFilterData({
            date_from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
            customer_id: '',
            status: '',
        });
        router.get(route('reports.job-profitability.index'));
    };

    const maxTrendValue = Math.max(...(monthlyTrend.map(d => d.revenue) || [1]), 1);

    const summaryCards = [
        {
            name: 'Total Revenue',
            value: formatCurrency(summary?.total_revenue),
            icon: DollarSign,
            color: 'from-emerald-500 to-emerald-600',
            bgColor: 'bg-emerald-50 dark:bg-emerald-900/20',
            textColor: 'text-emerald-600 dark:text-emerald-400',
        },
        {
            name: 'Total Cost',
            value: formatCurrency(summary?.total_cost),
            icon: TrendingDown,
            color: 'from-red-500 to-red-600',
            bgColor: 'bg-red-50 dark:bg-red-900/20',
            textColor: 'text-red-600 dark:text-red-400',
        },
        {
            name: 'Net Profit',
            value: formatCurrency(summary?.total_profit),
            icon: summary?.total_profit >= 0 ? TrendingUp : TrendingDown,
            color: summary?.total_profit >= 0 ? 'from-blue-500 to-blue-600' : 'from-orange-500 to-orange-600',
            bgColor: summary?.total_profit >= 0 ? 'bg-blue-50 dark:bg-blue-900/20' : 'bg-orange-50 dark:bg-orange-900/20',
            textColor: summary?.total_profit >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-orange-600 dark:text-orange-400',
        },
        {
            name: 'Profit Margin',
            value: `${(summary?.avg_margin || 0).toFixed(1)}%`,
            icon: Target,
            color: 'from-purple-500 to-purple-600',
            bgColor: 'bg-purple-50 dark:bg-purple-900/20',
            textColor: 'text-purple-600 dark:text-purple-400',
        },
    ];

    return (
        <AppLayout title="Job Profitability Report">
            <Head title="Job Profitability Report" />
            <div className="space-y-3">
                
          
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Reports" 
                        subTitle="Job Profitability" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Reports', href: route('reports.job-profitability.index') },
                        ]} 
                    />
                    <Button variant="secondary" size="md" onClick={handleExport}>
                        <Download className="w-4 h-4 mr-1.5" /> Export CSV
                    </Button>
                </div>

              
                <div className="card p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
                        <FormInput 
                            label="Customer" 
                            name="customer_id" 
                            type="select"
                            value={filterData.customer_id} 
                            onChange={(v) => setFilterData({ ...filterData, customer_id: v })} 
                            options={[{ value: '', label: 'All Customers' }, ...customers]}
                        />
                        <FormInput 
                            label="Status" 
                            name="status" 
                            type="select"
                            value={filterData.status} 
                            onChange={(v) => setFilterData({ ...filterData, status: v })} 
                            options={[{ value: '', label: 'All Status' }, ...statuses]}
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

                {/* Job Stats & Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Job Stats */}
                    <div className="card p-6">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Briefcase className="w-5 h-5 text-blue-500" /> Job Overview
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Total Jobs</span>
                                <span className="text-xl font-bold text-blue-600 dark:text-blue-400">{summary?.total_jobs || 0}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Profitable
                                </span>
                                <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{summary?.profitable_jobs || 0}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-900/20">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                    <XCircle className="w-4 h-4 text-red-600" /> In Loss
                                </span>
                                <span className="text-xl font-bold text-red-600 dark:text-red-400">{summary?.loss_jobs || 0}</span>
                            </div>
                        </div>
                    </div>

                    {/* Monthly Trend Chart */}
                    <div className="lg:col-span-2 card p-6">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <BarChart3 className="w-5 h-5 text-emerald-500" /> Monthly Trend
                        </h3>
                        {monthlyTrend && monthlyTrend.length > 0 ? (
                            <div className="h-64 flex items-end justify-between gap-3 px-2">
                                {monthlyTrend.map((data, i) => {
                                    const heightPercentage = (data.revenue / maxTrendValue) * 100;
                                    return (
                                        <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                                            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {formatCurrency(data.revenue)}
                                            </div>
                                            <div 
                                                className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 hover:from-emerald-700 hover:to-emerald-500 rounded-t-lg transition-all cursor-pointer shadow-md" 
                                                style={{ height: `${Math.max(heightPercentage, 5)}%` }}
                                            ></div>
                                            <div className="text-xs font-medium text-gray-500 dark:text-gray-400 text-center">
                                                {data.month}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-gray-400 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
                                No data available for the selected period.
                            </div>
                        )}
                    </div>
                </div>

                {/* Detailed Jobs Table */}
                <div className="card overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                        <h3 className="text-lg font-bold flex items-center gap-2">
                            <Briefcase className="w-5 h-5 text-purple-500" /> Job-wise Profitability Breakdown
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th text-left">Job #</th>
                                    <th className="table-th text-left">Customer</th>
                                    <th className="table-th text-left">Status</th>
                                    <th className="table-th text-right">Revenue</th>
                                    <th className="table-th text-right">Cost</th>
                                    <th className="table-th text-right">Profit</th>
                                    <th className="table-th text-right">Margin</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {jobs.length > 0 ? jobs.map((job) => (
                                    <tr key={job.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="table-td font-mono font-semibold text-gray-900 dark:text-white">
                                            {job.job_number}
                                        </td>
                                        <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                            {job.customer}
                                        </td>
                                        <td className="table-td">
                                            <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${
                                                job.status === 'completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' :
                                                job.status === 'in_progress' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' :
                                                job.status === 'open' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                                                'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                                            }`}>
                                                {job.status?.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="table-td text-right font-semibold text-emerald-600 dark:text-emerald-400">
                                            {formatCurrency(job.revenue)}
                                        </td>
                                        <td className="table-td text-right font-semibold text-red-600 dark:text-red-400">
                                            {formatCurrency(job.cost)}
                                        </td>
                                        <td className={`table-td text-right font-bold ${
                                            job.profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                                        }`}>
                                            {formatCurrency(job.profit)}
                                        </td>
                                        <td className="table-td text-right">
                                            <span className={`inline-flex items-center gap-1 text-sm font-bold ${
                                                job.margin >= 20 ? 'text-emerald-600 dark:text-emerald-400' :
                                                job.margin >= 0 ? 'text-amber-600 dark:text-amber-400' :
                                                'text-red-600 dark:text-red-400'
                                            }`}>
                                                {job.margin >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                                {job.margin.toFixed(1)}%
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-12 text-center text-gray-500">
                                            <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                            <p className="text-sm">No jobs found for the selected filters.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                            {jobs.length > 0 && (
                                <tfoot className="bg-gray-50 dark:bg-slate-800 border-t-2 border-gray-300 dark:border-slate-600">
                                    <tr>
                                        <td colSpan="3" className="table-td text-right font-bold text-gray-900 dark:text-white">
                                            TOTAL
                                        </td>
                                        <td className="table-td text-right font-bold text-emerald-600 dark:text-emerald-400">
                                            {formatCurrency(summary?.total_revenue)}
                                        </td>
                                        <td className="table-td text-right font-bold text-red-600 dark:text-red-400">
                                            {formatCurrency(summary?.total_cost)}
                                        </td>
                                        <td className={`table-td text-right font-bold ${
                                            summary?.total_profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                                        }`}>
                                            {formatCurrency(summary?.total_profit)}
                                        </td>
                                        <td className="table-td text-right font-bold text-purple-600 dark:text-purple-400">
                                            {(summary?.avg_margin || 0).toFixed(1)}%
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