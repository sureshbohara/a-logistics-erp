import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import MaterialIssuesTable from './Table';
import MaterialIssueFormModal from './FormModal';

export default function MaterialIssuesIndex({ materialIssues, filters, warehouses, jobs }) {
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = materialIssues?.data ?? (Array.isArray(materialIssues) ? materialIssues : []);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        
        if (!term) {
            return list;
        }
        
        return list.filter(m =>
            m.issue_number?.toLowerCase().includes(term) ||
            m.purpose?.toLowerCase().includes(term) ||
            m.warehouse?.name?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const handleCreate = () => {
        setEditing(null);
        setIsModalOpen(true);
    };

    const handleEdit = (m) => {
        setEditing(m);
        setIsModalOpen(true);
    };

    const handleClose = () => {
        setIsModalOpen(false);
        setEditing(null);
    };

    const handleSuccess = () => {
        setIsModalOpen(false);
        setEditing(null);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Are you sure you want to delete Material Issue "${number}"?`)) {
            router.delete(route('inventory.material-issues.destroy', id), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout title="Material Issues">
            <Head title="Material Issues" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Inventory"
                        subTitle="Material Issues"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Material Issues', href: route('inventory.material-issues.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Issue Material
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by issue number, purpose, or warehouse..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="inputClass pl-10"
                        />
                    </div>
                </div>

                <MaterialIssuesTable
                    materialIssues={filtered}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                />

                <MaterialIssueFormModal
                    isOpen={isModalOpen}
                    onClose={handleClose}
                    editing={editing}
                    onSuccess={handleSuccess}
                    warehouses={warehouses}
                    jobs={jobs}
                />
            </div>
        </AppLayout>
    );
}