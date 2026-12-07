import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { 
    DollarSign, TrendingDown, TrendingUp, Target, 
    Filter, BarChart3 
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

export default function RevenueCostIndex({ filters = {}, data }) {
    const [filterData, setFilterData] = useState({
        date_from: filters.date_from || new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
        date_to: filters.date_to || new Date().toISOString().split('T')[0],
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.revenue-cost.index'), filterData, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleReset = () => {
        setFilterData({
            date_from: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
            date_to: new Date().toISOString().split('T')[0],
        });
        router.get(route('reports.revenue-cost.index'));
    };

    const maxTrendValue = Math.max(
        ...(data?.monthly_trend?.map(d => Math.max(d.revenue, d.cost)) || [1]), 
        1
    );

    const summaryCards = [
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
            color: data?.summary?.net_profit >= 0 ? 'from-blue-500 to-blue-600' : 'from-orange-500 to-orange-600',
        },
        {
            name: 'Profit Margin',
            value: `${(data?.summary?.profit_margin || 0).toFixed(1)}%`,
            icon: Target,
            color: 'from-purple-500 to-purple-600',
        },
    ];

    return (
        <AppLayout title="Revenue vs Cost Report">
            <Head title="Revenue vs Cost Report" />
            <div className="space-y-3">
                
          
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Reports" 
                        subTitle="Revenue vs Cost" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Revenue vs Cost', href: route('reports.revenue-cost.index') },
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

                {/* Monthly Trend Chart */}
                <div className="card p-6">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-blue-500" /> Monthly Revenue vs Cost Trend
                    </h3>
                    
                    {data?.monthly_trend && data.monthly_trend.length > 0 ? (
                        <div className="h-72 flex items-end justify-between gap-4 px-2">
                            {data.monthly_trend.map((d, i) => {
                                const revHeight = (d.revenue / maxTrendValue) * 100;
                                const costHeight = (d.cost / maxTrendValue) * 100;
                                return (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                                        <div className="flex items-end gap-1 w-full justify-center h-56">
                                            {/* Revenue Bar */}
                                            <div 
                                                className="w-1/2 bg-gradient-to-t from-emerald-600 to-emerald-400 hover:from-emerald-700 hover:to-emerald-500 rounded-t-md transition-all cursor-pointer relative group/bar"
                                                style={{ height: `${Math.max(revHeight, 2)}%` }}
                                            >
                                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-10">
                                                    Rev: {formatCurrency(d.revenue)}
                                                </div>
                                            </div>
                                            {/* Cost Bar */}
                                            <div 
                                                className="w-1/2 bg-gradient-to-t from-red-600 to-red-400 hover:from-red-700 hover:to-red-500 rounded-t-md transition-all cursor-pointer relative group/bar"
                                                style={{ height: `${Math.max(costHeight, 2)}%` }}
                                            >
                                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-10">
                                                    Cost: {formatCurrency(d.cost)}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-xs font-medium text-gray-500 dark:text-gray-400 text-center mt-2">
                                            {d.month}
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
                    
                    {/* Legend */}
                    <div className="flex justify-center gap-6 mt-6 text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-emerald-500"></div>
                            <span className="text-gray-600 dark:text-gray-300">Revenue</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-red-500"></div>
                            <span className="text-gray-600 dark:text-gray-300">Cost</span>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}