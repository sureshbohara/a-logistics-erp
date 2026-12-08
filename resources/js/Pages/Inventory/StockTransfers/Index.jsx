import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import StockTransfersTable from './Table';
import StockTransferFormModal from './FormModal';

export default function StockTransfersIndex({ stockTransfers, filters, warehouses }) {
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = stockTransfers?.data ?? (Array.isArray(stockTransfers) ? stockTransfers : []);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(s =>
            s.transfer_number?.toLowerCase().includes(term) ||
            s.from_warehouse?.name?.toLowerCase().includes(term) ||
            s.to_warehouse?.name?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const handleCreate = () => {
        setEditing(null);
        setIsModalOpen(true);
    };

    const handleEdit = (s) => {
        setEditing(s);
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
        if (confirm(`Are you sure you want to delete Stock Transfer "${number}"?`)) {
            router.delete(route('inventory.stock-transfers.destroy', id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Stock Transfers">
            <Head title="Stock Transfers" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Inventory"
                        subTitle="Stock Transfers"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Stock Transfers', href: route('inventory.stock-transfers.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> New Transfer
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by transfer number or warehouse..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="inputClass pl-10"
                        />
                    </div>
                </div>

                <StockTransfersTable
                    stockTransfers={filtered}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                />

                <StockTransferFormModal
                    isOpen={isModalOpen}
                    onClose={handleClose}
                    editing={editing}
                    onSuccess={handleSuccess}
                    warehouses={warehouses}
                />
            </div>
        </AppLayout>
    );
}