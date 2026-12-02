import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Globe, Pencil, Trash2 } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import CountriesTable from './Table';
import CountryFormModal from './FormModal';

export default function CountriesIndex({ countries }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = countries?.data ?? (Array.isArray(countries) ? countries : []);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(c => c.country_name?.toLowerCase().includes(term) || c.country_code?.toLowerCase().includes(term));
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (c) => { setEditing(c); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, name) => {
        if (confirm(`Delete country "${name}"?`)) {
            router.delete(route('organization.countries.destroy', id), { preserveScroll: true });
        }
    };

     const handleStatus = (id, currentStatus) => {
        router.post(route('organization.countries.status', id), { 
            is_active: !currentStatus 
        }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Countries">
            <Head title="Countries" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Master Data" subTitle="Countries List" breadcrumbItems={[
                        { label: 'Master Data', href: route('dashboard') },
                        { label: 'Countries', href: route('organization.countries.index') }
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Country
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or code..." value={search} 
                            onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <CountriesTable countries={filtered} onDelete={handleDelete} onEdit={handleEdit} onStatus={handleStatus} />
                <CountryFormModal isOpen={isModalOpen} onClose={handleClose} editing={editing} onSuccess={handleSuccess} />
            </div>
        </AppLayout>
    );
}