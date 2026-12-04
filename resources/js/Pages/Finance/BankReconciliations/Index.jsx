import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, CheckCircle, Eye, Pencil, Trash2 } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import BankReconciliationFormModal from './FormModal';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_COLORS = {
    draft:     'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    reopened:  'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
};

export default function BankReconciliationsIndex({ reconciliations, bankAccounts = [] }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = reconciliations?.data ?? (Array.isArray(reconciliations) ? reconciliations : []);
    const filtered = list.filter(r => 
        r.bank_account?.account_name?.toLowerCase().includes(search.toLowerCase()) ||
        r.status?.toLowerCase().includes(search.toLowerCase())
    );

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (r) => { setEditing(r); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this reconciliation?')) {
            router.delete(route('finance.bank-reconciliations.destroy', id), { preserveScroll: true });
        }
    };

    const handleComplete = (id) => {
        if (confirm('Mark this reconciliation as completed?')) {
            router.post(route('finance.bank-reconciliations.complete', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Bank Reconciliations">
            <Head title="Bank Reconciliations" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle="Bank Reconciliations" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Bank Reconciliations', href: route('finance.bank-reconciliations.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> New Reconciliation
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search by account or status..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Account</th>
                                    <th className="table-th">Statement Date</th>
                                    <th className="table-th text-right">Statement Balance</th>
                                    <th className="table-th text-right">Book Balance</th>
                                    <th className="table-th text-right">Difference</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {filtered.length > 0 ? filtered.map((r) => (
                                    <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td text-sm">
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-4 h-4 text-blue-600" />
                                                <div>
                                                    <p className="font-medium">{r.bank_account?.account_name}</p>
                                                    <p className="text-xs text-gray-500 font-mono">{r.bank_account?.account_number}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="table-td text-sm">{formatDisplayDate(r.statement_date)}</td>
                                        <td className="table-td text-right font-medium">{formatNumber(r.statement_closing_balance, 2)}</td>
                                        <td className="table-td text-right font-medium">{formatNumber(r.book_closing_balance, 2)}</td>
                                        <td className="table-td text-right">
                                            <span className={`font-semibold ${
                                                r.difference === 0 
                                                    ? 'text-emerald-600' 
                                                    : r.difference > 0 
                                                        ? 'text-blue-600' 
                                                        : 'text-red-600'
                                            }`}>
                                                {r.difference > 0 ? '+' : ''}{formatNumber(r.difference, 2)}
                                            </span>
                                        </td>
                                        <td className="table-td">
                                            <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium capitalize ${STATUS_COLORS[r.status]}`}>
                                                {r.status}
                                            </span>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end gap-2">
                                                {r.status === 'draft' && (
                                                    <button 
                                                        onClick={() => handleComplete(r.id)} 
                                                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded border border-emerald-200"
                                                        title="Complete"
                                                    >
                                                        <CheckCircle className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                                {r.status === 'draft' && (
                                                    <button 
                                                        onClick={() => handleEdit(r)} 
                                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200"
                                                    >
                                                        <Pencil className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                                {r.status === 'draft' && (
                                                    <button 
                                                        onClick={() => handleDelete(r.id)} 
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-12 text-center text-gray-500">
                                            No reconciliations found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <BankReconciliationFormModal 
                    isOpen={isModalOpen} 
                    onClose={handleClose} 
                    editing={editing} 
                    onSuccess={handleSuccess}
                    bankAccounts={bankAccounts}
                />
            </div>
        </AppLayout>
    );
}