import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Percent } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import TaxRatesTable from './Table';
import TaxRateFormModal from './FormModal';

export default function TaxRatesIndex({ taxRates }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = taxRates?.data ?? (Array.isArray(taxRates) ? taxRates : []);
    
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(t => t.tax_name?.toLowerCase().includes(term) || t.tax_code?.toLowerCase().includes(term));
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (t) => { setEditing(t); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, name) => {
        if (confirm(`Delete tax rate "${name}"?`)) {
            router.delete(route('master.tax-rates.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('master.tax-rates.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Tax Rates">
            <Head title="Tax Rates" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Master Data" subTitle="Tax Rates List" breadcrumbItems={[
                        { label: 'Master Data', href: route('dashboard') },
                        { label: 'Tax Rates', href: route('master.tax-rates.index') }
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Tax Rate
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or code..." value={search} 
                            onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <TaxRatesTable taxRates={filtered} onDelete={handleDelete} onEdit={handleEdit} onStatus={handleStatus} />
                <TaxRateFormModal isOpen={isModalOpen} onClose={handleClose} editing={editing} onSuccess={handleSuccess} />
            </div>
        </AppLayout>
    );
}