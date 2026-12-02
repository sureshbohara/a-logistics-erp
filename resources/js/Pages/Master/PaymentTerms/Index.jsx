import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Clock } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import PaymentTermsTable from './Table';
import PaymentTermFormModal from './FormModal';

export default function PaymentTermsIndex({ paymentTerms }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = paymentTerms?.data ?? (Array.isArray(paymentTerms) ? paymentTerms : []);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(p => p.term_name?.toLowerCase().includes(term) || p.term_code?.toLowerCase().includes(term));
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (p) => { setEditing(p); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, name) => {
        if (confirm(`Delete payment term "${name}"?`)) router.delete(route('master.payment-terms.destroy', id), { preserveScroll: true });
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('master.payment-terms.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Payment Terms">
            <Head title="Payment Terms" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Master Data" subTitle="Payment Terms List" breadcrumbItems={[{ label: 'Master Data', href: route('dashboard') }, { label: 'Payment Terms', href: route('master.payment-terms.index') }]} />
                    <Button variant="primary" size="md" onClick={handleCreate}><Plus className="w-4 h-4 mr-1.5" /> Add Payment Term</Button>
                </div>
                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or code..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>
                <PaymentTermsTable paymentTerms={filtered} onDelete={handleDelete} onEdit={handleEdit} onStatus={handleStatus} />
                <PaymentTermFormModal isOpen={isModalOpen} onClose={handleClose} editing={editing} onSuccess={handleSuccess} />
            </div>
        </AppLayout>
    );
}