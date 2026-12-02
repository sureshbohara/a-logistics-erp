import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, UserPlus } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import SuppliersTable from './Table';
import { SUPPLIER_TYPES, SUPPLIER_STATUS_OPTIONS } from '@/constants/options';

export default function SuppliersIndex({ suppliers, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [type, setType] = useState(filters.supplier_type || '');

    const list = suppliers?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('crm.suppliers.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            supplier_type: overrides.supplier_type ?? type,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._supSearch);
        window._supSearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, name) => {
        if (confirm(`Delete supplier "${name}"?`)) {
            router.delete(route('crm.suppliers.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
        router.post(route('crm.suppliers.status', id), { status: newStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Suppliers">
            <Head title="Suppliers" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="CRM" subTitle="Suppliers" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Suppliers', href: route('crm.suppliers.index') },
                    ]} />
                    <a href={route('crm.suppliers.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> Add Supplier
                        </Button>
                    </a>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by name, code, email or phone..."
                                value={search} onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10" />
                        </div>
                        <select value={type}
                            onChange={(e) => { setType(e.target.value); applyFilters({ supplier_type: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Types</option>
                            {SUPPLIER_TYPES.map(t => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </select>
                        <select value={status}
                            onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Statuses</option>
                            {SUPPLIER_STATUS_OPTIONS.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <SuppliersTable suppliers={list} onDelete={handleDelete} onStatus={handleStatus} />
            </div>
        </AppLayout>
    );
}