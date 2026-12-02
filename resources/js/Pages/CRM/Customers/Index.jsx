import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Users } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import CustomersTable from './Table';

export default function CustomersIndex({ customers, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    const list = customers?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('crm.customers.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._searchTimeout);
        window._searchTimeout = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, name) => {
        if (confirm(`Delete customer "${name}"?`)) {
            router.delete(route('crm.customers.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
        router.post(route('crm.customers.status', id), { status: newStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Customers">
            <Head title="Customers" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="CRM"
                        subTitle="Customers"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'CRM', href: route('crm.customers.index') },
                        ]}
                    />
                    <a href={route('crm.customers.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> Add Customer
                        </Button>
                    </a>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name, code, email or phone..."
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10"
                            />
                        </div>
                        <select
                            value={status}
                            onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }}
                            className="inputClass"
                        >
                            <option value="">All Statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="blacklisted">Blacklisted</option>
                        </select>
                    </div>
                </div>

                <CustomersTable customers={list} onDelete={handleDelete} onStatus={handleStatus} />
            </div>
        </AppLayout>
    );
}