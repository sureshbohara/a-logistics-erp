import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, PhoneCall } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FollowUpsTable from './Table';
import FollowUpFormModal from './FormModal';
import { FOLLOW_UP_STATUS_OPTIONS, FOLLOW_UP_TYPES } from '@/constants/options';

export default function FollowUpsIndex({ followUps, filters = {}, employees = [], leads = [], customers = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [employee, setEmployee] = useState(filters.employee_id || '');
    const [type, setType] = useState(filters.follow_up_type || '');

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = followUps?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('crm.follow-ups.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            employee_id: overrides.employee_id ?? employee,
            follow_up_type: overrides.follow_up_type ?? type,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._fuSearch);
        window._fuSearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleCreate = () => { setEditing(null); setModalOpen(true); };
    const handleEdit = (fu) => { setEditing(fu); setModalOpen(true); };
    const handleClose = () => { setModalOpen(false); setEditing(null); };

    const handleDelete = (id) => {
        if (confirm('Delete this follow-up?')) {
            router.delete(route('crm.follow-ups.destroy', id), { preserveScroll: true });
        }
    };

    const handleComplete = (id) => {
        if (confirm('Mark this follow-up as completed?')) {
            router.post(route('crm.follow-ups.complete', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Follow-ups">
            <Head title="Follow-ups" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="CRM" subTitle="Follow-ups" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'CRM', href: route('crm.follow-ups.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Follow-up
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="relative lg:col-span-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search notes..."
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
                            {FOLLOW_UP_STATUS_OPTIONS.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                        <select
                            value={employee}
                            onChange={(e) => { setEmployee(e.target.value); applyFilters({ employee_id: e.target.value }); }}
                            className="inputClass"
                        >
                            <option value="">All Employees</option>
                            {employees.map(e => (
                                <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>
                            ))}
                        </select>
                        <select
                            value={type}
                            onChange={(e) => { setType(e.target.value); applyFilters({ follow_up_type: e.target.value }); }}
                            className="inputClass"
                        >
                            <option value="">All Types</option>
                            {FOLLOW_UP_TYPES.map(t => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <FollowUpsTable
                    followUps={list}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onComplete={handleComplete}
                />

                <FollowUpFormModal
                    isOpen={modalOpen}
                    onClose={handleClose}
                    followUp={editing}
                    employees={employees}
                    leads={leads}
                    customers={customers}
                />
            </div>
        </AppLayout>
    );
}