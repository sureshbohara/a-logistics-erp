import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search, Truck } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const STATUS_STYLES = {
    active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    inactive: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    maintenance: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    retired: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function VehiclesIndex({ vehicles, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    const list = vehicles?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('transport.vehicles.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._vehSearch);
        window._vehSearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Delete vehicle "${number}"?`)) {
            router.delete(route('transport.vehicles.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, newStatus) => {
        router.post(route('transport.vehicles.status', id), { status: newStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Vehicles">
            <Head title="Vehicles" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Transport" subTitle="Vehicles" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Operations', href: route('transport.vehicles.index') },
                    ]} />
                    <Link href={route('transport.vehicles.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Vehicle
                        </Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-3">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by vehicle number, type, brand..."
                                value={search} onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10" />
                        </div>
                        <select value={status}
                            onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="maintenance">Maintenance</option>
                            <option value="retired">Retired</option>
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-blue-50 dark:bg-blue-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Vehicle #</th>
                                    <th className="table-th">Type</th>
                                    <th className="table-th">Brand/Model</th>
                                    <th className="table-th">Capacity</th>
                                    <th className="table-th">Ownership</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((v) => (
                                    <tr key={v.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <Truck className="w-4 h-4 text-blue-600" />
                                                <p className="font-medium text-sm font-mono">{v.vehicle_number}</p>
                                            </div>
                                        </td>
                                        <td className="table-td text-sm capitalize">{v.vehicle_type}</td>
                                        <td className="table-td text-sm">{v.brand} {v.model}</td>
                                        <td className="table-td text-sm">
                                            {v.capacity_kg && <div>{v.capacity_kg} kg</div>}
                                            {v.capacity_cbm && <div className="text-xs text-gray-500">{v.capacity_cbm} CBM</div>}
                                        </td>
                                        <td className="table-td text-sm capitalize">{v.ownership_type}</td>
                                        <td className="table-td">
                                            <select
                                                value={v.status || 'active'}
                                                onChange={(e) => handleStatus(v.id, e.target.value)}
                                                className={`text-xs font-medium px-3 py-1.5 rounded-lg border-0 cursor-pointer focus:ring-2 focus:ring-blue-500 capitalize ${STATUS_STYLES[v.status] || STATUS_STYLES.active}`}
                                            >
                                                <option value="active">Active</option>
                                                <option value="inactive">Inactive</option>
                                                <option value="maintenance">Maintenance</option>
                                                <option value="retired">Retired</option>
                                            </select>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link href={route('transport.vehicles.edit', v.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                                                    Edit
                                                </Link>
                                                <button onClick={() => handleDelete(v.id, v.vehicle_number)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                            <Truck className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                            <p className="text-sm font-medium">No vehicles found</p>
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