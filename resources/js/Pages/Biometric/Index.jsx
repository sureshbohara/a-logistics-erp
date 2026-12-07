import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, RefreshCw } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import BiometricTable from './Table';
import BiometricFormModal from './FormModal';

export default function BiometricIndex({ devices, branches = [], employees = [] }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = devices?.data ?? (Array.isArray(devices) ? devices : []);
    
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(d => 
            d.device_name?.toLowerCase().includes(term) || 
            d.serial_number?.toLowerCase().includes(term) ||
            d.ip_address?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (d) => { setEditing(d); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, name) => {
        if (confirm(`Delete Biometric Device "${name}"?`)) {
            router.delete(route('biometric.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('biometric.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    const handleSyncDevice = (id, name) => {
        if (confirm(`Sync attendance logs from "${name}"?`)) {
            router.post(route('biometric.sync', id), {}, { preserveScroll: true });
        }
    };

    const handleSyncAll = () => {
        if (confirm('Sync all unsynced biometric logs to Attendance table?')) {
            router.post(route('biometric.sync-to-attendance'), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Biometric Devices">
            <Head title="Biometric Devices" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="HR" subTitle="Biometric Devices" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Biometric', href: route('biometric.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Button variant="secondary" size="md" onClick={handleSyncAll}>
                            <RefreshCw className="w-4 h-4 mr-1.5" /> Sync Logs to Attendance
                        </Button>
                        <Button variant="primary" size="md" onClick={handleCreate}>
                            <Plus className="w-4 h-4 mr-1.5" /> Add Device
                        </Button>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search by name, serial number, or IP..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </div>

                <BiometricTable 
                    devices={filtered} 
                    onDelete={handleDelete} 
                    onEdit={handleEdit} 
                    onStatus={handleStatus}
                    onSync={handleSyncDevice}
                />

                <BiometricFormModal 
                    isOpen={isModalOpen} 
                    onClose={handleClose} 
                    editing={editing} 
                    onSuccess={handleSuccess} 
                    branches={branches} 
                />
            </div>
        </AppLayout>
    );
}