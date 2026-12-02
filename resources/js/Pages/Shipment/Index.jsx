import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Ship } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ShipmentsTable from './Table';
import { SHIPMENT_STATUS_OPTIONS, SHIPMENT_MODES } from '@/constants/options';

export default function ShipmentsIndex({ shipments, filters = {}, customers = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [mode, setMode] = useState(filters.shipment_mode || '');

    const list = shipments?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('shipment.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            shipment_mode: overrides.shipment_mode ?? mode,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._shipSearch);
        window._shipSearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Delete shipment "${number}"?`)) {
            router.delete(route('shipment.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, newStatus) => {
        router.post(route('shipment.status', id), { status: newStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Shipments">
            <Head title="Shipments" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Operations" subTitle="Shipments" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Operations', href: route('shipment.index') },
                    ]} />
                    <a href={route('shipment.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Shipment
                        </Button>
                    </a>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by shipment number, shipper, consignee..."
                                value={search} onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10" />
                        </div>
                        <select value={mode}
                            onChange={(e) => { setMode(e.target.value); applyFilters({ shipment_mode: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Modes</option>
                            {SHIPMENT_MODES.map(m => (
                                <option key={m.value} value={m.value}>{m.label}</option>
                            ))}
                        </select>
                        <select value={status}
                            onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Statuses</option>
                            {SHIPMENT_STATUS_OPTIONS.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <ShipmentsTable shipments={list} onDelete={handleDelete} onStatus={handleStatus} />
            </div>
        </AppLayout>
    );
}