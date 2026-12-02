import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, TrendingUp } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import LeadsTable from './Table';
import { LEAD_STATUS_OPTIONS, LEAD_SOURCES } from '@/constants/options';

export default function LeadsIndex({ leads, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [source, setSource] = useState(filters.source || '');

    const list = leads?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('crm.leads.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            source: overrides.source ?? source,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._leadSearch);
        window._leadSearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, name) => {
        if (confirm(`Delete lead "${name}"?`)) {
            router.delete(route('crm.leads.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatusChange = (id, newStatus) => {
        router.post(route('crm.leads.status', id), { status: newStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Leads">
            <Head title="Leads" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb title="Dashboard" subTitle="Leads" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'CRM', href: route('crm.leads.index') },
                    ]} />

                    <a href={route('crm.leads.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> Add Lead
                        </Button>
                    </a>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name, company, email, phone..."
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
                            {LEAD_STATUS_OPTIONS.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                        <select
                            value={source}
                            onChange={(e) => { setSource(e.target.value); applyFilters({ source: e.target.value }); }}
                            className="inputClass"
                        >
                            <option value="">All Sources</option>
                            {LEAD_SOURCES.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <LeadsTable
                    leads={list}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                />
            </div>
        </AppLayout>
    );
}