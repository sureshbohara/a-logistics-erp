import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Calendar } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import HolidaysTable from './Table';
import HolidayFormModal from './FormModal';

export default function HolidaysIndex({ holidays }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const list = holidays?.data ?? (Array.isArray(holidays) ? holidays : []);
    
    const filtered = useMemo(() => {
        const term = search.toLowerCase();
        return list.filter(h => h.holiday_name?.toLowerCase().includes(term));
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (h) => { setEditing(h); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };
    const handleDelete = (id, name) => { if (confirm(`Delete holiday "${name}"?`)) router.delete(route('hr.holidays.destroy', id), { preserveScroll: true }); };

    return (
        <AppLayout title="Holidays">
            <Head title="Holidays" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Dashboard" subTitle="Holidays" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard') }, { label: 'Organization & HR', href: route('hr.holidays.index') }]} />
                    <Button variant="primary" size="md" onClick={handleCreate}><Plus className="w-4 h-4 mr-1.5" /> Add Holiday</Button>
                </div>
                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by holiday name..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>
                <HolidaysTable holidays={filtered} onDelete={handleDelete} onEdit={handleEdit} />
                <HolidayFormModal isOpen={isModalOpen} onClose={handleClose} editing={editing} onSuccess={handleSuccess} />
            </div>
        </AppLayout>
    );
}