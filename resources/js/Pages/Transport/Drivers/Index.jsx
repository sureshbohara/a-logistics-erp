import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search, User } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDisplayDate } from '@/utils/date';

const STATUS_STYLES = {
    active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    inactive: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    suspended: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    terminated: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function DriversIndex({ drivers, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    const list = drivers?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('transport.drivers.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._drvSearch);
        window._drvSearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, name) => {
        if (confirm(`Delete driver "${name}"?`)) {
            router.delete(route('transport.drivers.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, newStatus) => {
        router.post(route('transport.drivers.status', id), { status: newStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Drivers">
            <Head title="Drivers" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Transport" subTitle="Drivers" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Operations', href: route('transport.drivers.index') },
                    ]} />
                    <Link href={route('transport.drivers.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Driver
                        </Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-3">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by driver name, code, phone, license..."
                                value={search} onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10" />
                        </div>
                        <select value={status}
                            onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="suspended">Suspended</option>
                            <option value="terminated">Terminated</option>
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Driver Code</th>
                                    <th className="table-th">Name</th>
                                    <th className="table-th">Phone</th>
                                    <th className="table-th">License #</th>
                                    <th className="table-th">License Expiry</th>
                                    <th className="table-th">Employment</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((d) => (
                                    <tr key={d.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <User className="w-4 h-4 text-emerald-600" />
                                                <p className="font-medium text-sm font-mono">{d.driver_code}</p>
                                            </div>
                                        </td>
                                        <td className="table-td text-sm font-medium">{d.driver_name}</td>
                                        <td className="table-td text-sm">{d.phone}</td>
                                        <td className="table-td text-sm font-mono">{d.license_number}</td>
                                        <td className="table-td text-sm">{d.license_expiry ? formatDisplayDate(d.license_expiry) : '—'}</td>
                                        <td className="table-td text-sm capitalize">{d.employment_type?.replace('_', ' ')}</td>
                                        <td className="table-td">
                                            <select
                                                value={d.status || 'active'}
                                                onChange={(e) => handleStatus(d.id, e.target.value)}
                                                className={`text-xs font-medium px-3 py-1.5 rounded-lg border-0 cursor-pointer focus:ring-2 focus:ring-blue-500 capitalize ${STATUS_STYLES[d.status] || STATUS_STYLES.active}`}
                                            >
                                                <option value="active">Active</option>
                                                <option value="inactive">Inactive</option>
                                                <option value="suspended">Suspended</option>
                                                <option value="terminated">Terminated</option>
                                            </select>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link href={route('transport.drivers.edit', d.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                                                    Edit
                                                </Link>
                                                <button onClick={() => handleDelete(d.id, d.driver_name)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="8" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                            <User className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                            <p className="text-sm font-medium">No drivers found</p>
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