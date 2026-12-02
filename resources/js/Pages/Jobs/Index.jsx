import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import JobsTable from './Table';
import { JOB_STATUS_OPTIONS, JOB_PRIORITIES,SERVICE_TYPES } from '@/constants/options';

export default function JobsIndex({ jobs, filters = {}, customers = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [priority, setPriority] = useState(filters.priority || '');
    const [customerId, setCustomerId] = useState(filters.customer_id || '');

    const list = jobs?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('jobs.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            priority: overrides.priority ?? priority,
            customer_id: overrides.customer_id ?? customerId,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._jobSearch);
        window._jobSearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Delete job "${number}"?`)) {
            router.delete(route('jobs.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, newStatus) => {
        router.post(route('jobs.status', id), { status: newStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Jobs">
            <Head title="Jobs" />
            <div className="space-y-3">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb title="Operations" subTitle="Jobs" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Operations', href: route('jobs.index') },
                    ]} />
                    <a href={route('jobs.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Job
                        </Button>
                    </a>

                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by job number or title..."
                                value={search} onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10" />
                        </div>
                        <select value={customerId}
                            onChange={(e) => { setCustomerId(e.target.value); applyFilters({ customer_id: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Customers</option>
                            {customers.map(c => (
                                <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                        </select>
                        <select value={priority}
                            onChange={(e) => { setPriority(e.target.value); applyFilters({ priority: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Priorities</option>
                            {JOB_PRIORITIES.map(p => (
                                <option key={p.value} value={p.value}>{p.label}</option>
                            ))}
                        </select>
                        <select value={status}
                            onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Statuses</option>
                            {JOB_STATUS_OPTIONS.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <JobsTable jobs={list} onDelete={handleDelete} onStatus={handleStatus} />
            </div>
        </AppLayout>
    );
}