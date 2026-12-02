import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, FileCheck } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import CustomsTable from './Table';
import { CUSTOMS_STATUS_OPTIONS, DECLARATION_TYPES } from '@/constants/options';

export default function CustomsIndex({ cases, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [type, setType] = useState(filters.declaration_type || '');

    const list = cases?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('customs.cases.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            declaration_type: overrides.declaration_type ?? type,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._cusSearch);
        window._cusSearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Delete customs case "${number}"?`)) {
            router.delete(route('customs.cases.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, newStatus) => {
        router.post(route('customs.cases.status', id), { status: newStatus }, { preserveScroll: true });
    };
    return (
        <AppLayout title="Customs Cases">
            <Head title="Customs Cases" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Operations" subTitle="Customs" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Operations', href: route('customs.cases.index') },
                    ]} />
                    <a href={route('customs.cases.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Case
                        </Button>
                    </a>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by case number, declaration..."
                                value={search} onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10" />
                        </div>
                        <select value={type}
                            onChange={(e) => { setType(e.target.value); applyFilters({ declaration_type: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Types</option>
                            {DECLARATION_TYPES.map(t => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </select>
                        <select value={status}
                            onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Statuses</option>
                            {CUSTOMS_STATUS_OPTIONS.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <CustomsTable cases={list} onDelete={handleDelete} onStatus={handleStatus} />
            </div>
        </AppLayout>
    );
}