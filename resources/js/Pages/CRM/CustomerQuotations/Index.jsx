import React, { useState } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import QuotationsTable from './Table';
import { QUOTATION_STATUS_OPTIONS } from '@/constants/options';

export default function CustomerQuotationsIndex({ quotations, filters = {}, customers = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [customerId, setCustomerId] = useState(filters.customer_id || '');

    const list = quotations?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('crm.customer-quotations.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            customer_id: overrides.customer_id ?? customerId,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._qSearch);
        window._qSearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Delete quotation "${number}"?`)) {
            router.delete(route('crm.customer-quotations.destroy', id), { preserveScroll: true });
        }
    };


    const handleStatus = (id, newStatus) => {
        router.post(route('crm.customer-quotations.status', id), { status: newStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Quotations">
            <Head title="Customer Quotations" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb title="CRM" subTitle="Quotations" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'CRM', href: route('crm.customer-quotations.index') },
                    ]} />

                    <Link href={route('crm.customer-quotations.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Quotation
                        </Button>
                    </Link>
                    
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by quotation number or customer..."
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10"
                            />
                        </div>
                        <select
                            value={customerId}
                            onChange={(e) => { setCustomerId(e.target.value); applyFilters({ customer_id: e.target.value }); }}
                            className="inputClass"
                        >
                            <option value="">All Customers</option>
                            {customers.map(c => (
                                <option key={c.id} value={c.id}>
                                    {c.company_name || c.contact_person || c.customer_code}
                                </option>
                            ))}
                        </select>
                        <select
                            value={status}
                            onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }}
                            className="inputClass"
                        >
                            <option value="">All Statuses</option>
                            {QUOTATION_STATUS_OPTIONS.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <QuotationsTable
                    quotations={list}
                    onDelete={handleDelete}
                    onStatus={handleStatus}
                />
            </div>
        </AppLayout>
    );
}