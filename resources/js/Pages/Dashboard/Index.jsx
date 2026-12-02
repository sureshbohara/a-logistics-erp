import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { 
    Package, DollarSign, AlertCircle, Briefcase, 
    ArrowUpRight, ArrowDownRight, CheckCircle2, 
    FileText, TrendingUp 
} from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';


const formatCurrency = (amount) => {
    if (!amount) return 'NPR 0';
    if (amount >= 1000000) return `NPR ${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `NPR ${(amount / 1000).toFixed(0)}k`;
    return `NPR ${amount.toLocaleString()}`;
};

export default function Dashboard({ stats, alerts, recentActivities, chartData }) {
    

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
            value: formatCurrency(stats?.monthly_revenue), 
            subtitle: 'This month', 
            icon: DollarSign, 
            color: 'from-emerald-500 to-emerald-600', 
            trend: 'up', trendValue: '+8.2%' 
        },
        { 
            name: 'Pending Invoices', 
            value: stats?.pending_invoices_count || 0, 
            subtitle: `${formatCurrency(stats?.pending_invoices_amount)} outstanding`, 
            icon: AlertCircle, 
            color: 'from-amber-500 to-amber-600', 
            trend: 'down', trendValue: 'Action needed' 
        },
        { 
            name: 'Active Customers', 
            value: stats?.active_customers || 0, 
            subtitle: 'Registered clients', 
            icon: Briefcase, 
            color: 'from-purple-500 to-purple-600', 
            trend: 'up', trendValue: 'Growing' 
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

    const getActivityIcon = (iconName) => {
        switch(iconName) {
            case 'check': return CheckCircle2;
            case 'dollar': return DollarSign;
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

    const colorMap = {
        red: { border: 'border-red-200 dark:border-red-900/50', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400' },
        amber: { border: 'border-amber-200 dark:border-amber-900/50', bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400' },
        blue: { border: 'border-blue-200 dark:border-blue-900/50', bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' },
    };


    const maxRevenue = Math.max(...(chartData?.map(d => d.revenue) || [1]));

    return (
        <AppLayout title="Dashboard">
            <Head title="Dashboard Overview" />
            <div className="space-y-6">
                
                {/* Primary Stats */}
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

                {/* Critical Alerts */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {criticalAlerts.map((alert, index) => {
                        const Icon = alert.icon;
                        const colors = colorMap[alert.color];
                        return (
                            <div key={index} className={`bg-white dark:bg-slate-800 rounded-xl border ${colors.border} p-5 flex items-center justify-between hover:shadow-md transition-all`}>
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-xl ${colors.bg}`}>
                                        <Icon className={`w-6 h-6 ${colors.text}`} />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{alert.title}</p>
                                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{alert.value}</h3>
                                        <p className={`text-xs ${colors.text} mt-1`}>{alert.subtitle}</p>
                                    </div>
                                </div>
                                <Link href={alert.link} className={`text-xs font-semibold ${colors.text} hover:underline`}>
                                    {alert.linkText} &rarr;
                                </Link>
                            </div>
                        );
                    })}
                </div>

                {/* Charts & Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Dynamic Chart Area */}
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
                                                {formatCurrency(data.revenue)}
                                            </div>
                                            <div 
                                                className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 hover:from-emerald-700 hover:to-emerald-500 rounded-t-lg transition-all cursor-pointer shadow-md" 
                                                style={{ height: `${Math.max(heightPercentage, 5)}%` }} // Min 5% height for visibility
                                            ></div>
                                            <div className="text-xs font-medium text-gray-500 dark:text-gray-400">{data.month}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-gray-400">
                                No revenue data available for the last 6 months.
                            </div>
                        )}
                    </div>

                    {/* Live Activity */}
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Live Activity</h2>
                            <span className="flex items-center text-xs text-green-600 dark:text-green-400">
                                <span className="w-2 h-2 bg-green-500 rounded-full mr-1.5 animate-pulse"></span> Real-time
                            </span>
                        </div>
                        <div className="space-y-3 max-h-72 overflow-y-auto custom-scrollbar pr-2">
                            {recentActivities && recentActivities.length > 0 ? (
                                recentActivities.map((activity, index) => {
                                    const Icon = getActivityIcon(activity.icon);
                                    const colorClass = getColorClasses(activity.color);
                                    return (
                                        <div key={activity.id || index} className={`flex items-start space-x-3 p-3 rounded-lg ${colorClass}`}>
                                            <div className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-sm">
                                                <Icon className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 dark:text-gray-200 truncate">{activity.title}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{activity.subtitle}</p>
                                                <p className="text-[10px] text-gray-400 mt-1">{activity.time}</p>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="text-sm text-gray-500 text-center py-4">No recent activities.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}