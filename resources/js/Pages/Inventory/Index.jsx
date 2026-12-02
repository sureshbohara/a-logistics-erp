import React, { useState, useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import InventoryTable from './Table';
import InventoryFormModal from './FormModal';
import InventoryHistoryModal from './HistoryModal';

export default function InventoryIndex({ items, allItems = [], warehouses = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [historyItem, setHistoryItem] = useState(null);

    const list = items?.data ?? (Array.isArray(items) ? items : []);
    
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(item => 
            item.item_name?.toLowerCase().includes(term) || 
            item.category?.toLowerCase().includes(term) ||
            item.warehouse?.name?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const handleCreate = () => setIsModalOpen(true);
    const handleClose = () => setIsModalOpen(false);
    const handleSuccess = () => setIsModalOpen(false);
    const handleHistory = (item) => setHistoryItem(item);

    return (
        <AppLayout title="Inventory">
            <Head title="Inventory" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Inventory" 
                        subTitle="Stock Overview" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') }, 
                            { label: 'Inventory', href: route('inventory.index') }
                        ]} 
                    />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Adjust Stock
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search by item name, category, or warehouse..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </div>

                <InventoryTable items={filtered} onHistory={handleHistory} />
                
                <InventoryFormModal 
                    isOpen={isModalOpen} 
                    onClose={handleClose} 
                    onSuccess={handleSuccess} 
                    allItems={allItems}
                    warehouses={warehouses}
                />

                <InventoryHistoryModal 
                    isOpen={!!historyItem} 
                    onClose={() => setHistoryItem(null)} 
                    item={historyItem} 
                />
            </div>
        </AppLayout>
    );
}