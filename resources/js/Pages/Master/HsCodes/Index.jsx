import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, FileText } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import HsCodesTable from './Table';
import HsCodeFormModal from './FormModal';

export default function HsCodesIndex({ hsCodes, countries }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = hsCodes?.data ?? (Array.isArray(hsCodes) ? hsCodes : []);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(h => h.hs_code?.toLowerCase().includes(term) || h.description?.toLowerCase().includes(term));
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (h) => { setEditing(h); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, code) => {
        if (confirm(`Delete HS Code "${code}"?`)) router.delete(route('master.hs-codes.destroy', id), { preserveScroll: true });
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('master.hs-codes.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="HS Codes">
            <Head title="HS Codes" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Master Data" subTitle="HS Codes List" breadcrumbItems={[{ label: 'Master Data', href: route('dashboard') }, { label: 'HS Codes', href: route('master.hs-codes.index') }]} />
                    <Button variant="primary" size="md" onClick={handleCreate}><Plus className="w-4 h-4 mr-1.5" /> Add HS Code</Button>
                </div>
                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by code or description..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>
                <HsCodesTable hsCodes={filtered} onDelete={handleDelete} onEdit={handleEdit} onStatus={handleStatus} />
                <HsCodeFormModal isOpen={isModalOpen} onClose={handleClose} editing={editing} onSuccess={handleSuccess} countries={countries} />
            </div>
        </AppLayout>
    );
}