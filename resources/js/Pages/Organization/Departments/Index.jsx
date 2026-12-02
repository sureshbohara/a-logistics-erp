import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Layers } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import DepartmentsTable from './Table';
import DepartmentFormModal from './FormModal';

export default function DepartmentsIndex({ departments, branches, managers }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = departments?.data ?? (Array.isArray(departments) ? departments : []);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(d => d.department_name?.toLowerCase().includes(term) || d.department_code?.toLowerCase().includes(term));
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (d) => { setEditing(d); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, name) => {
        if (confirm(`Delete department "${name}"?`)) {
            router.delete(route('organization.departments.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('organization.departments.status', id), { 
            is_active: !currentStatus 
        }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Departments">
            <Head title="Departments" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                     <Breadcrumb title="Organization" subTitle="Departments" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') }, 
                        { label: 'Organization & HR', href: route('organization.departments.index') }
                    ]} />

          
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Department
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or code..." value={search} 
                            onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <DepartmentsTable departments={filtered} onDelete={handleDelete} onEdit={handleEdit} onStatus={handleStatus} />
                <DepartmentFormModal isOpen={isModalOpen} onClose={handleClose} editing={editing} onSuccess={handleSuccess} branches={branches} managers={managers} />
            </div>
        </AppLayout>
    );
}