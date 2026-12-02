import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, DollarSign } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import CurrenciesTable from './Table';
import CurrencyFormModal from './FormModal';

export default function CurrenciesIndex({ currencies }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = currencies?.data ?? (Array.isArray(currencies) ? currencies : []);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(c => c.name?.toLowerCase().includes(term) || c.code?.toLowerCase().includes(term));
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (c) => { setEditing(c); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, name) => {
        if (confirm(`Delete currency "${name}"?`)) {
            router.delete(route('organization.currencies.destroy', id), { preserveScroll: true });
        }
    };

      const handleStatus = (id, currentStatus) => {
        router.post(route('organization.currencies.status', id), { 
            is_active: !currentStatus 
        }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Currencies">
            <Head title="Currencies" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Master Data" subTitle="Currencies List" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Currencies', href: route('organization.currencies.index') }
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Currency
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or code..." value={search} 
                            onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <CurrenciesTable currencies={filtered} onDelete={handleDelete} onEdit={handleEdit} onStatus={handleStatus} />
                <CurrencyFormModal isOpen={isModalOpen} onClose={handleClose} editing={editing} onSuccess={handleSuccess} />
            </div>
        </AppLayout>
    );
}