import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Calendar } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDisplayDate } from '@/Utils/date'; 
import AccountingPeriodFormModal from './FormModal';

export default function AccountingPeriodsIndex({ periods }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = periods?.data ?? (Array.isArray(periods) ? periods : []);
    const filtered = list.filter(p => p.period_name?.toLowerCase().includes(search.toLowerCase()));

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (p) => { setEditing(p); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id, name) => {
        if (confirm(`Delete period "${name}"?`)) router.delete(route('finance.accounting-periods.destroy', id), { preserveScroll: true });
    };

    const handleClosePeriod = (id) => {
        if (confirm('Are you sure you want to close this period? This action cannot be undone.')) {
            router.post(route('finance.accounting-periods.close', id), {}, { preserveScroll: true });
        }
    };

    const STATUS_COLORS = {
        open: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
        closed: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
        locked: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    };

    return (
        <AppLayout title="Accounting Periods">
            <Head title="Accounting Periods" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle="Accounting Periods" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Accounting Periods', href: route('finance.accounting-periods.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}><Plus className="w-4 h-4 mr-1.5" /> Add Period</Button>
                </div>

                <div className="card p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by period name..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Period Name</th>
                                    <th className="table-th">Start Date</th>
                                    <th className="table-th">End Date</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {filtered.length > 0 ? filtered.map((p) => (
                                    <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td font-medium">{p.period_name}</td>
                                        <td className="table-td text-sm">{formatDisplayDate(p.start_date)}</td>
                                        <td className="table-td text-sm">{formatDisplayDate(p.end_date)}</td>
                                        <td className="table-td"><span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium capitalize ${STATUS_COLORS[p.status]}`}>{p.status}</span></td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end gap-2">
                                                {p.status === 'open' && <button onClick={() => handleClosePeriod(p.id)} className="px-2 py-1 text-xs text-amber-600 hover:bg-amber-50 rounded border border-amber-200">Close</button>}
                                                <button onClick={() => handleEdit(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                                                <button onClick={() => handleDelete(p.id, p.period_name)} className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : <tr><td colSpan="5" className="px-4 py-12 text-center text-gray-500">No accounting periods found</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>

                <AccountingPeriodFormModal isOpen={isModalOpen} onClose={handleClose} editing={editing} onSuccess={handleSuccess} />
            </div>
        </AppLayout>
    );
}