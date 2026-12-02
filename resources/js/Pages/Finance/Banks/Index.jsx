import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Landmark } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormModal from './FormModal';

export default function BanksIndex({ banks, countries = [] }) {
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = banks?.data ?? (Array.isArray(banks) ? banks : []);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(b =>
            b.bank_name?.toLowerCase().includes(term) ||
            b.bank_code?.toLowerCase().includes(term) ||
            b.swift_code?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setModalOpen(true); };
    const handleEdit = (b) => { setEditing(b); setModalOpen(true); };
    const handleClose = () => { setModalOpen(false); setEditing(null); };

    const handleDelete = (id, name) => {
        if (confirm(`Delete bank "${name}"?`)) {
            router.delete(route('finance.banks.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('finance.banks.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Banks">
            <Head title="Banks" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle="Banks" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Finance', href: '#' },
                        { label: 'Banks', href: route('finance.banks.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Bank
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name, code or SWIFT..."
                            value={search} onChange={(e) => setSearch(e.target.value)}
                            className="inputClass pl-10" />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px]">
                            <thead className="bg-emerald-50">
                                <tr>
                                    <th className="table-th">Bank Name</th>
                                    <th className="table-th">Code</th>
                                    <th className="table-th">SWIFT</th>
                                    <th className="table-th">Branch</th>
                                    <th className="table-th">Country</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {filtered.length > 0 ? filtered.map((bank) => (
                                    <tr key={bank.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <Landmark className="w-4 h-4 text-blue-600" />
                                                <p className="font-medium text-sm">{bank.bank_name}</p>
                                            </div>
                                        </td>
                                        <td className="table-td font-mono text-sm">{bank.bank_code || '—'}</td>
                                        <td className="table-td font-mono text-xs">{bank.swift_code || '—'}</td>
                                        <td className="table-td text-sm">{bank.branch_name || '—'}</td>
                                        <td className="table-td text-sm">{bank.country?.country_name || '—'}</td>
                                        <td className="table-td">
                                            <button onClick={() => handleStatus(bank.id, bank.is_active)}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full ${bank.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                                <span className={`inline-block h-4 w-4 rounded-full bg-white shadow ${bank.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                            </button>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => handleEdit(bank)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200 dark:border-blue-800">Edit</button>
                                                <button onClick={() => handleDelete(bank.id, bank.bank_name)} className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200 dark:border-red-800">Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="7" className="px-4 py-12 text-center text-gray-500">No banks found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <FormModal
                isOpen={modalOpen}
                onClose={handleClose}
                editing={editing}
                countries={countries}
            />
        </AppLayout>
    );
}