import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { Bell, Search, Trash2, ChevronLeft, ChevronRight, CheckCheck, Info, AlertTriangle, AlertCircle, CheckCircle2 } from 'lucide-react';

const SEVERITY_META = {
    info: { icon: Info, bg: 'bg-blue-100 dark:bg-blue-900/30', border: 'border-blue-200 dark:border-blue-800', text: 'text-blue-600 dark:text-blue-400' },
    success: { icon: CheckCircle2, bg: 'bg-emerald-100 dark:bg-emerald-900/30', border: 'border-emerald-200 dark:border-emerald-800', text: 'text-emerald-600 dark:text-emerald-400' },
    warning: { icon: AlertTriangle, bg: 'bg-amber-100 dark:bg-amber-900/30', border: 'border-amber-200 dark:border-amber-800', text: 'text-amber-600 dark:text-amber-400' },
    danger: { icon: AlertCircle, bg: 'bg-red-100 dark:bg-red-900/30', border: 'border-red-200 dark:border-red-800', text: 'text-red-600 dark:text-red-400' },
};

export default function AlertsIndex({ alerts, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [severity, setSeverity] = useState(filters.severity || '');
    const [read, setRead] = useState(filters.read || 'all');

    const alertList = alerts?.data ?? [];
    const pagination = {
        current: alerts?.current_page ?? 1,
        last: alerts?.last_page ?? 1,
    };

    const unreadCount = alertList.filter((a) => !a.read_at).length;

    const applyFilters = (overrides = {}) => {
        router.get(route('notifications.alerts.index'), {
            search: overrides.search ?? search,
            severity: overrides.severity ?? severity,
            read: overrides.read ?? read,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        applyFilters({ search: value });
    };

    const handleMarkRead = (id) => {
        router.post(route('notifications.alerts.mark-read', { alert: id }), {}, { preserveScroll: true });
    };

    const handleMarkAllRead = () => {
        if (confirm('Mark all notifications as read?')) {
            router.post(route('notifications.alerts.mark-all-read'), {}, { preserveScroll: true });
        }
    };

    const handleDelete = (id, title) => {
        if (confirm(`Delete notification "${title}"?`)) {
            router.delete(route('notifications.alerts.destroy', { alert: id }), { preserveScroll: true });
        }
    };

    const goToPage = (page) => {
        router.get(route('notifications.alerts.index'), {
            search, severity, read, page,
        }, { preserveState: true, preserveScroll: true });
    };

    return (
        <AppLayout title="Notifications">
            <Head title="Notifications" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="System"
                        subTitle="Notifications List"
                        breadcrumbItems={[
                            { label: 'System', href: route('dashboard') },
                            { label: 'Notifications', href: route('notifications.alerts.index') },
                        ]}
                    />

                    {unreadCount > 0 && (
                        <Button variant="secondary" size="md" onClick={handleMarkAllRead}>
                            <CheckCheck className="w-4 h-4 mr-1.5" />
                            Mark All Read ({unreadCount})
                        </Button>
                    )}
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="relative md:col-span-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search notifications..."
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10"
                            />
                        </div>

                        <select
                            value={severity}
                            onChange={(e) => { setSeverity(e.target.value); applyFilters({ severity: e.target.value }); }}
                            className="inputClass"
                        >
                            <option value="">All Severities</option>
                            <option value="info">Info</option>
                            <option value="success">Success</option>
                            <option value="warning">Warning</option>
                            <option value="danger">Danger</option>
                        </select>

                        <select
                            value={read}
                            onChange={(e) => { setRead(e.target.value); applyFilters({ read: e.target.value }); }}
                            className="inputClass"
                        >
                            <option value="all">All</option>
                            <option value="unread">Unread Only</option>
                            <option value="read">Read Only</option>
                        </select>
                    </div>
                </div>

                <div className="card divide-y divide-gray-200 dark:divide-slate-700">
                    {alertList.length > 0 ? (
                        alertList.map((alert) => {
                            const meta = SEVERITY_META[alert.severity] || SEVERITY_META.info;
                            const Icon = meta.icon;
                            const isUnread = !alert.read_at;

                            return (
                                <div key={alert.id} className={`flex items-start gap-4 p-4 hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors ${isUnread ? 'bg-blue-50/30 dark:bg-blue-900/5' : ''}`}>
                                    <div className={`p-2.5 rounded-xl ${meta.bg} ${meta.border} border`}>
                                        <Icon className={`w-5 h-5 ${meta.text}`} />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">{alert.title}</h3>
                                            {isUnread && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />}
                                        </div>

                                        {alert.message && (
                                            <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">{alert.message}</p>
                                        )}

                                        <div className="flex items-center gap-3 mt-1.5">
                                            <span className={`text-xs font-medium ${meta.text}`}>{alert.alert_type}</span>
                                            <span className="text-xs text-gray-400">•</span>
                                            <span className="text-xs text-gray-500">{new Date(alert.created_at).toLocaleString()}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1 flex-shrink-0">
                                        {isUnread && (
                                            <button onClick={() => handleMarkRead(alert.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors" title="Mark as read">
                                                <CheckCheck className="w-4 h-4" />
                                            </button>
                                        )}
                                        <button onClick={() => handleDelete(alert.id, alert.title)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors" title="Delete">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="p-12 text-center">
                            <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">No notifications</p>
                            <p className="text-xs text-gray-500 mt-1">
                                {search || severity || read !== 'all' ? 'No notifications match your filters.' : 'You are all caught up!'}
                            </p>
                        </div>
                    )}
                </div>

                {pagination.last > 1 && (
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Page {pagination.current} of {pagination.last}
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="secondary"
                                size="sm"
                                disabled={pagination.current <= 1}
                                onClick={() => goToPage(pagination.current - 1)}
                            >
                                <ChevronLeft className="w-4 h-4 mr-1" /> Prev
                            </Button>
                            <Button
                                variant="secondary"
                                size="sm"
                                disabled={pagination.current >= pagination.last}
                                onClick={() => goToPage(pagination.current + 1)}
                            >
                                Next <ChevronRight className="w-4 h-4 ml-1" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}