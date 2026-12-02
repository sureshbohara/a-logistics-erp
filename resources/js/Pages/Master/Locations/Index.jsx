import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, MapPin } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import LocationsTable from './Table';
import LocationFormModal from './FormModal';

export default function LocationsIndex({ locations, countries }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = locations?.data ?? (Array.isArray(locations) ? locations : []);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(l => l.location_name?.toLowerCase().includes(term) || l.location_code?.toLowerCase().includes(term));
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (l) => { setEditing(l); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, name) => {
        if (confirm(`Delete location "${name}"?`)) router.delete(route('master.locations.destroy', id), { preserveScroll: true });
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('master.locations.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Locations">
            <Head title="Locations" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb title="Master Data" subTitle="Locations List" breadcrumbItems={[{ label: 'Master Data', href: route('dashboard') }, { label: 'Locations', href: route('master.locations.index') }]} />
                    <Button variant="primary" size="md" onClick={handleCreate}><Plus className="w-4 h-4 mr-1.5" /> Add Location</Button>
                </div>
                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or code..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>
                <LocationsTable locations={filtered} onDelete={handleDelete} onEdit={handleEdit} onStatus={handleStatus} />
                <LocationFormModal isOpen={isModalOpen} onClose={handleClose} editing={editing} onSuccess={handleSuccess} countries={countries} />
            </div>
        </AppLayout>
    );
}