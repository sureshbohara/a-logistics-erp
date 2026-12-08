import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import WarehousesTable from './Table';
import WarehouseFormModal from './FormModal';

export default function WarehousesIndex({ warehouses, filters, managers }) {
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = warehouses?.data ?? (Array.isArray(warehouses) ? warehouses : []);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) {
            return list;
        }

        return list.filter(
            (w) =>
                w.name?.toLowerCase().includes(term) ||
                w.location?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const handleCreate = () => {
        setEditing(null);
        setIsModalOpen(true);
    };

    const handleEdit = (warehouse) => {
        setEditing(warehouse);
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

    const handleDelete = (id, name) => {
        if (confirm(`Are you sure you want to delete warehouse "${name}"?`)) {
            router.delete(route('inventory.warehouses.destroy', id), {
                preserveScroll: true,
            });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(
            route('inventory.warehouses.toggle-status', id),
            { is_active: !currentStatus },
            { preserveScroll: true }
        );
    };

    return (
        <AppLayout title="Warehouses">
            <Head title="Warehouses" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Inventory"
                        subTitle="Warehouses List"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            {
                                label: 'Warehouses',
                                href: route('inventory.warehouses.index'),
                            },
                        ]}
                    />

                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" />
                        Add Warehouse
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name or location..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="inputClass pl-10"
                        />
                    </div>
                </div>

                <WarehousesTable
                    warehouses={filtered}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                    onStatus={handleStatus}
                />

                <WarehouseFormModal
                    isOpen={isModalOpen}
                    onClose={handleClose}
                    editing={editing}
                    onSuccess={handleSuccess}
                    managers={managers}
                />
            </div>
        </AppLayout>
    );
}