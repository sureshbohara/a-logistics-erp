import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { 
    Package, DollarSign, AlertCircle, Briefcase, 
    ArrowUpRight, ArrowDownRight, CheckCircle2, 
    FileText, TrendingUp, ClipboardCheck, Wallet, 
    PieChart, Zap, ArrowRight, Activity
} from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';

import { formatCurrency, formatRelativeTime } from '@/Utils/date';

const formatCompactCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'NPR 0';
    const num = parseFloat(amount);
    if (num >= 1000000) return `NPR ${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `NPR ${(num / 1000).toFixed(0)}k`;
    return formatCurrency(num, 'NPR', 0); 
};

export default function Dashboard({ stats, financials, alerts, jobStats, recentActivities, chartData, topActiveJobs }) {
    
    const primaryStats = [
        { 
            name: 'Total Jobs', 
            value: stats?.total_jobs || 0, 
            subtitle: 'Across all branches', 
            icon: Package, 
            color: 'from-blue-500 to-blue-600', 
            trend: 'up', trendValue: 'Active' 
        },
        { 
            name: 'Monthly Revenue', 
            value: formatCompactCurrency(stats?.monthly_revenue), 
            subtitle: 'This month', 
            icon: DollarSign, 
            color: 'from-emerald-500 to-emerald-600', 
            trend: 'up', trendValue: '+8.2%' 
        },
        { 
            name: 'Net Profit', 
            value: formatCompactCurrency(stats?.monthly_net_profit), 
            subtitle: `Exp: ${formatCompactCurrency(stats?.monthly_expenses)}`, 
            icon: TrendingUp, 
            color: (stats?.monthly_net_profit || 0) >= 0 ? 'from-emerald-500 to-emerald-600' : 'from-red-500 to-red-600', 
            trend: (stats?.monthly_net_profit || 0) >= 0 ? 'up' : 'down', 
            trendValue: (stats?.monthly_net_profit || 0) >= 0 ? 'Profitable' : 'Loss' 
        },
        { 
            name: 'Pending Approvals', 
            value: stats?.pending_approvals || 0, 
            subtitle: `${stats?.approved_today || 0} approved by you today`, 
            icon: ClipboardCheck, 
            color: 'from-purple-500 to-purple-600', 
            trend: 'down', trendValue: 'Action needed' 
        },
    ];

    const criticalAlerts = [
        { 
            title: 'Low Stock Items', 
            value: alerts?.low_stock_items || 0, 
            subtitle: 'Needs immediate restock', 
            icon: AlertCircle, 
            color: 'red', 
            link: route('inventory.index'), 
            linkText: 'View Stock' 
        },
        { 
            title: 'Pending POs', 
            value: alerts?.pending_pos || 0, 
            subtitle: 'Awaiting your approval', 
            icon: FileText, 
            color: 'blue', 
            link: route('procurement.purchase-orders.index'), 
            linkText: 'Review' 
        },
        { 
            title: 'In Transit', 
            value: alerts?.in_transit_shipments || 0, 
            subtitle: 'Shipments on the way', 
            icon: Package, 
            color: 'amber', 
            link: route('shipment.index'), 
            linkText: 'Track' 
        },
    ];

    const colorMap = {
        red: { border: 'border-red-200 dark:border-red-900/50', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400' },
        amber: { border: 'border-amber-200 dark:border-amber-900/50', bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400' },
        blue: { border: 'border-blue-200 dark:border-blue-900/50', bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' },
    };

    const getActivityIcon = (iconName) => {
        switch(iconName) {
            case 'check': return CheckCircle2;
            case 'dollar': return DollarSign;
            case 'alert': return AlertCircle;
            default: return FileText;
        }
    };

    const getColorClasses = (color) => {
        const colors = {
            green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
            blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
            red: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
            gray: 'bg-gray-50 dark:bg-gray-900/20 text-gray-600 dark:text-gray-400',
        };
        return colors[color] || colors.gray;
    };

    const maxRevenue = Math.max(...(chartData?.map(d => d.revenue) || [1]), 1);

    return (
        <AppLayout title="Dashboard">
            <Head title="Dashboard Overview" />
            <div className="space-y-6">
                
                {/* 1. Primary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {primaryStats.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <div key={index} className="relative overflow-hidden bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5 hover:shadow-lg transition-all">
                                <div className="flex items-center justify-between mb-3">
                                    <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                    <div className={`flex items-center text-xs font-semibold px-2 py-1 rounded-lg ${stat.trend === 'up' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                                        {stat.trend === 'up' ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
                                        {stat.trendValue}
                                    </div>
                                </div>
                                <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</h3>
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-1">{stat.name}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{stat.subtitle}</p>
                            </div>
                        );
                    })}
                </div>

                {/* 2. Financial Summary & Quick Actions */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-emerald-500" />
                            Financial Summary
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800">
                                <p className="text-xs text-emerald-600 dark:text-emerald-400 uppercase font-semibold mb-1">Total Receivables</p>
                                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                          
                                    {formatCurrency(financials?.receivables, 'NPR')}
                                </p>
                                <p className="text-xs text-emerald-600/70 mt-1">Unpaid Invoices</p>
                            </div>
                            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800">
                                <p className="text-xs text-red-600 dark:text-red-400 uppercase font-semibold mb-1">Total Payables</p>
                                <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                                    {formatCurrency(financials?.payables, 'NPR')}
                                </p>
                                <p className="text-xs text-red-600/70 mt-1">Unpaid Bills</p>
                            </div>
                            <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
                                <p className="text-xs text-blue-600 dark:text-blue-400 uppercase font-semibold mb-1">Cash Position</p>
                                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                    {formatCurrency(financials?.cash_position, 'NPR')}
                                </p>
                                <p className="text-xs text-blue-600/70 mt-1">Active Bank Accounts</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl p-6 text-white shadow-lg">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Zap className="w-5 h-5" /> Quick Actions
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            <Link href={route('finance.expenses.index')} className="bg-white/10 hover:bg-white/20 rounded-lg p-3 text-center transition-colors backdrop-blur-sm">
                                <Wallet className="w-6 h-6 mx-auto mb-2" />
                                <span className="text-xs font-medium">Expenses</span>
                            </Link>
                            <Link href={route('finance.invoices.index')} className="bg-white/10 hover:bg-white/20 rounded-lg p-3 text-center transition-colors backdrop-blur-sm">
                                <FileText className="w-6 h-6 mx-auto mb-2" />
                                <span className="text-xs font-medium">Invoices</span>
                            </Link>
                            <Link href={route('jobs.index')} className="bg-white/10 hover:bg-white/20 rounded-lg p-3 text-center transition-colors backdrop-blur-sm">
                                <Briefcase className="w-6 h-6 mx-auto mb-2" />
                                <span className="text-xs font-medium">New Job</span>
                            </Link>
                            <Link href={route('approval.pending')} className="bg-white/10 hover:bg-white/20 rounded-lg p-3 text-center transition-colors backdrop-blur-sm">
                                <ClipboardCheck className="w-6 h-6 mx-auto mb-2" />
                                <span className="text-xs font-medium">Approvals</span>
                            </Link>
                        </div>
                    </div>
                </div>

            
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                        {criticalAlerts.map((alert, index) => {
                            const Icon = alert.icon;
                            const colors = colorMap[alert.color];
                            return (
                                <div key={index} className={`bg-white dark:bg-slate-800 rounded-xl border ${colors.border} p-5 flex flex-col justify-between hover:shadow-md transition-all`}>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className={`p-3 rounded-xl ${colors.bg}`}>
                                            <Icon className={`w-6 h-6 ${colors.text}`} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">{alert.title}</p>
                                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{alert.value}</h3>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className={`text-xs ${colors.text}`}>{alert.subtitle}</p>
                                        <Link href={alert.link} className={`text-xs font-semibold ${colors.text} hover:underline flex items-center gap-1`}>
                                            {alert.linkText} <ArrowRight className="w-3 h-3" />
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <PieChart className="w-5 h-5 text-blue-500" /> Jobs by Status
                        </h3>
                        <div className="space-y-4">
                            {[
                                { label: 'Draft', value: jobStats?.draft || 0, color: 'bg-gray-500' },
                                { label: 'Open', value: jobStats?.open || 0, color: 'bg-blue-500' },
                                { label: 'In Progress', value: jobStats?.in_progress || 0, color: 'bg-amber-500' },
                                { label: 'Completed', value: jobStats?.completed || 0, color: 'bg-emerald-500' },
                            ].map((item) => {
                                const total = (jobStats?.draft||0) + (jobStats?.open||0) + (jobStats?.in_progress||0) + (jobStats?.completed||0) || 1;
                                const percentage = Math.round((item.value / total) * 100);
                                return (
                                    <div key={item.label}>
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2.5 h-2.5 rounded-full ${item.color}`}></div>
                                                <span className="text-sm text-gray-700 dark:text-gray-300">{item.label}</span>
                                            </div>
                                            <span className="text-sm font-semibold text-gray-900 dark:text-white">{item.value} <span className="text-xs text-gray-400 font-normal">({percentage}%)</span></span>
                                        </div>
                                        <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-1.5">
                                            <div className={`h-1.5 rounded-full ${item.color}`} style={{ width: `${percentage}%` }}></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

        
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Monthly Revenue</h2>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Last 6 months overview</p>
                            </div>
                            <TrendingUp className="w-5 h-5 text-emerald-500" />
                        </div>
                        
                        {chartData && chartData.length > 0 ? (
                            <div className="h-64 flex items-end justify-between gap-4 px-2">
                                {chartData.map((data, i) => {
                                    const heightPercentage = (data.revenue / maxRevenue) * 100;
                                    return (
                                        <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                                            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {formatCompactCurrency(data.revenue)}
                                            </div>
                                            <div 
                                                className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 hover:from-emerald-700 hover:to-emerald-500 rounded-t-lg transition-all cursor-pointer shadow-md" 
                                                style={{ height: `${Math.max(heightPercentage, 5)}%` }}
                                            ></div>
                                            <div className="text-xs font-medium text-gray-500 dark:text-gray-400">{data.month}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-gray-400 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
                                No revenue data available for the last 6 months.
                            </div>
                        )}
                    </div>

                    <div className="space-y-6">
                        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Briefcase className="w-5 h-5 text-purple-500" /> Top Active Jobs
                                </h3>
                                <Link href={route('jobs.index')} className="text-xs text-blue-600 hover:underline">View All</Link>
                            </div>
                            <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                                {topActiveJobs && topActiveJobs.length > 0 ? (
                                    topActiveJobs.map((job) => (
                                        <Link key={job.id} href={route('jobs.show', job.id)} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-slate-600">
                                            <div>
                                                <p className="text-sm font-semibold text-gray-900 dark:text-white">{job.job_number}</p>
                                                <p className="text-xs text-gray-500">{job.customer}</p>
                                            </div>
                                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                                job.status === 'In Progress' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                            }`}>
                                                {job.status}
                                            </span>
                                        </Link>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-500 text-center py-4">No active jobs at the moment.</p>
                                )}
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Activity className="w-5 h-5 text-blue-500" /> Live Activity
                                </h2>
                                <span className="flex items-center text-xs text-green-600 dark:text-green-400">
                                    <span className="w-2 h-2 bg-green-500 rounded-full mr-1.5 animate-pulse"></span> Real-time
                                </span>
                            </div>
                            <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                                {recentActivities && recentActivities.length > 0 ? (
                                    recentActivities.map((activity) => {
                                        const Icon = getActivityIcon(activity.icon);
                                        const colorClass = getColorClasses(activity.color);
                                        return (
                                            <div key={activity.id} className={`flex items-start space-x-3 p-3 rounded-lg ${colorClass} transition-colors`}>
                                                <div className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-sm flex-shrink-0">
                                                    <Icon className="w-4 h-4" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-200">
                                                        <span className="font-semibold">{activity.user}</span> {activity.action.toLowerCase()} {activity.subject}
                                                    </p>
                                                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5 truncate">{activity.description}</p>
                                                    <p className="text-[10px] text-gray-400 mt-1">
                                           
                                                        {activity.time} 
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p className="text-sm text-gray-500 text-center py-8">No recent activities.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}