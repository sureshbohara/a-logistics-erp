import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search, Package } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDisplayDate } from '@/utils/date';

const STATUS_STYLES = {
    scheduled: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const OPERATION_TYPES = {
    loading: 'Loading',
    unloading: 'Unloading',
    shifting: 'Shifting',
    stacking: 'Stacking',
    palletizing: 'Palletizing',
};

export default function CarryingIndex({ operations, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    const list = operations?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('transport.carrying.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._carrySearch);
        window._carrySearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Delete carrying operation "${number}"?`)) {
            router.delete(route('transport.carrying.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, newStatus) => {
        router.post(route('transport.carrying.status', id), { status: newStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Carrying Operations">
            <Head title="Carrying Operations" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Transport" subTitle="Carrying Operations" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Operations', href: route('transport.carrying.index') },
                    ]} />
                    <Link href={route('transport.carrying.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Operation
                        </Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by carrying number, cargo, origin..."
                                value={search} onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10" />
                        </div>
                        <select value={status}
                            onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Statuses</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px]">
                            <thead className="bg-purple-50 dark:bg-purple-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Operation #</th>
                                    <th className="table-th">Type</th>
                                    <th className="table-th">Route</th>
                                    <th className="table-th">Vehicle</th>
                                    <th className="table-th">Start Date</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((op) => (
                                    <tr key={op.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <Package className="w-4 h-4 text-purple-600" />
                                                <p className="font-medium text-sm font-mono">{op.carrying_number}</p>
                                            </div>
                                        </td>
                                        <td className="table-td text-sm capitalize">{OPERATION_TYPES[op.operation_type] || op.operation_type}</td>
                                        <td className="table-td text-sm">
                                            <span className="font-medium">{op.origin}</span>
                                            <span className="text-gray-400 mx-1">→</span>
                                            <span className="font-medium">{op.destination}</span>
                                        </td>
                                        <td className="table-td text-sm">{op.vehicle?.vehicle_number || '—'}</td>
                                        <td className="table-td text-sm">{op.start_date ? formatDisplayDate(op.start_date) : '—'}</td>
                                        <td className="table-td">
                                            <select
                                                value={op.status || 'scheduled'}
                                                onChange={(e) => handleStatus(op.id, e.target.value)}
                                                className={`text-xs font-medium px-3 py-1.5 rounded-lg border-0 cursor-pointer focus:ring-2 focus:ring-purple-500 capitalize ${STATUS_STYLES[op.status] || STATUS_STYLES.scheduled}`}
                                            >
                                                <option value="scheduled">Scheduled</option>
                                                <option value="in_progress">In Progress</option>
                                                <option value="completed">Completed</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link href={route('transport.carrying.show', op.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800">
                                                    View
                                                </Link>
                                                <Link href={route('transport.carrying.edit', op.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                                                    Edit
                                                </Link>
                                                <button onClick={() => handleDelete(op.id, op.carrying_number)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                            <Package className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                            <p className="text-sm font-medium">No carrying operations found</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}