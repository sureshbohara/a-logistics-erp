import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, DollarSign } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import SalaryComponentsTable from './Table';
import SalaryComponentFormModal from './FormModal';

export default function SalaryComponentsIndex({ components }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = components?.data ?? (Array.isArray(components) ? components : []);
    
    const filtered = useMemo(() => {
        const term = search.toLowerCase();
        return list.filter(c => c.component_name?.toLowerCase().includes(term) || c.component_code?.toLowerCase().includes(term));
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (c) => { setEditing(c); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };
    
    const handleDelete = (id, name) => {
     if (confirm(`Delete salary component "${name}"?`)) {
        router.delete(route('hr.salary-components.destroy', { salary_component: id }), {
            preserveScroll: true,
        });
    }
   };

    return (
        <AppLayout title="Salary Components">
            <Head title="Salary Components" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="HR" subTitle="Salary Components" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') }, 
                        { label: 'Organization & HR', href: route('hr.salary-components.index') }
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Component
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or code..." value={search} 
                            onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <SalaryComponentsTable components={filtered} onDelete={handleDelete} onEdit={handleEdit} />
                <SalaryComponentFormModal isOpen={isModalOpen} onClose={handleClose} editing={editing} onSuccess={handleSuccess} />
            </div>
        </AppLayout>
    );
}