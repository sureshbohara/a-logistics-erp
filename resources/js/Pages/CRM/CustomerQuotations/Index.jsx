import React, { useState } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { Plus, Search, FileSpreadsheet, Filter, X } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import QuotationsTable from './Table';
import { QUOTATION_STATUS_OPTIONS } from '@/constants/options';

export default function CustomerQuotationsIndex({
    quotations,
    filters = {},
    customers = [],
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [customerId, setCustomerId] = useState(filters.customer_id || '');

    const list = quotations?.data ?? [];
    const pagination = quotations ?? {};

    const hasActiveFilters = search || status || customerId;

   
    const customerOptions = (customers ?? []).map((c) => ({
        value: c.value ?? c.id,
        label: c.label ?? c.company_name ?? c.contact_person ?? c.customer_code,
    }));

    const applyFilters = (overrides = {}) => {
        router.get(
            route('crm.customer-quotations.index'),
            {
                search: overrides.search ?? search,
                status: overrides.status ?? status,
                customer_id: overrides.customer_id ?? customerId,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._qSearch);
        window._qSearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Delete quotation "${number}"?`)) {
            router.delete(route('crm.customer-quotations.destroy', id), {
                preserveScroll: true,
            });
        }
    };

    const handleStatus = (id, newStatus) => {
        router.post(
            route('crm.customer-quotations.status', id),
            { status: newStatus },
            { preserveScroll: true }
        );
    };

    const handleClearFilters = () => {
        setSearch('');
        setStatus('');
        setCustomerId('');
        router.get(route('crm.customer-quotations.index'), {}, { preserveScroll: true });
    };

    return (
        <AppLayout title="Customer Quotations">
            <Head title="Customer Quotations" />
            <div className="space-y-3">
         
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="CRM"
                        subTitle="Quotations"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'CRM', href: route('crm.customer-quotations.index') },
                        ]}
                    />
                    <Link href={route('crm.customer-quotations.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Quotation
                        </Button>
                    </Link>
                </div>

            
                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                 
                        <div className="relative md:col-span-5">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by quotation # or customer..."
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10"
                            />
                        </div>
  
                        <div className="md:col-span-3">
                            <select
                                value={customerId}
                                onChange={(e) => {
                                    setCustomerId(e.target.value);
                                    applyFilters({ customer_id: e.target.value });
                                }}
                                className="inputClass"
                            >
                                <option value="">All Customers</option>
                                {customerOptions.map((c) => (
                                    <option key={c.value} value={c.value}>
                                        {c.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                       
                        <div className="md:col-span-3">
                            <select
                                value={status}
                                onChange={(e) => {
                                    setStatus(e.target.value);
                                    applyFilters({ status: e.target.value });
                                }}
                                className="inputClass"
                            >
                                <option value="">All Statuses</option>
                                {QUOTATION_STATUS_OPTIONS.map((s) => (
                                    <option key={s.value} value={s.value}>
                                        {s.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                 
                        <div className="md:col-span-1">
                            {hasActiveFilters ? (
                                <button
                                    onClick={handleClearFilters}
                                    className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-red-600 border border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/20 transition-colors"
                                    title="Clear filters"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            ) : (
                                <div className="w-full inline-flex items-center justify-center px-3 py-2 rounded-lg text-sm text-gray-400 dark:text-gray-500">
                                    <Filter className="w-4 h-4" />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

         
                <QuotationsTable
                    quotations={list}
                    onDelete={handleDelete}
                    onStatus={handleStatus}
                />

         
                {pagination.links && pagination.links.length > 3 && (
                    <div className="flex flex-wrap justify-center gap-1">
                        {pagination.links.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url || '#'}
                                preserveScroll
                                className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${
                                    link.active
                                        ? 'bg-emerald-600 text-white border-emerald-600'
                                        : link.url
                                        ? 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700'
                                        : 'bg-gray-100 dark:bg-slate-800 text-gray-400 border-gray-200 dark:border-slate-700 cursor-not-allowed'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}