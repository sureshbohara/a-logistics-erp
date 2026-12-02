import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, CalendarDays } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import LeaveTypesTable from './Table';
import LeaveTypeFormModal from './FormModal';

export default function LeaveTypesIndex({ leaveTypes }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = leaveTypes?.data ?? (Array.isArray(leaveTypes) ? leaveTypes : []);
    const filtered = useMemo(() => {
        const term = search.toLowerCase();
        return list.filter(l => l.leave_name?.toLowerCase().includes(term) || l.leave_code?.toLowerCase().includes(term));
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (l) => { setEditing(l); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };
    const handleDelete = (id, name) => {
        if (confirm(`Delete leave type "${name}"?`)) router.delete(route('hr.leave-types.destroy', id), { preserveScroll: true });
    };
    const handleStatus = (id, isActive) => {
        router.post(route('hr.leave-types.status', id), { is_active: !isActive }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Leave Types">
            <Head title="Leave Types" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb title="Dashboard" subTitle="Leave Types" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard') }, { label: 'Organization & HR', href: route('hr.leave-types.index') }]} />
                    <Button variant="primary" size="md" onClick={handleCreate}><Plus className="w-4 h-4 mr-1.5" /> Add Leave Type</Button>
                </div>
                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or code..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>
                <LeaveTypesTable leaveTypes={filtered} onDelete={handleDelete} onEdit={handleEdit} onStatus={handleStatus} />
                <LeaveTypeFormModal isOpen={isModalOpen} onClose={handleClose} editing={editing} onSuccess={handleSuccess} />
            </div>
        </AppLayout>
    );
}