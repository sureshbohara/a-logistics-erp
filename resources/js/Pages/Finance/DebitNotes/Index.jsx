import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, FileText, Eye, Pencil, Trash2, CheckCircle } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_STYLES = {
    draft:     'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    issued:    'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    applied:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'issued', label: 'Issued' },
    { value: 'applied', label: 'Applied' },
    { value: 'cancelled', label: 'Cancelled' },
];

export default function DebitNotesIndex({ debitNotes, filters = {}, suppliers = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [supplierId, setSupplierId] = useState(filters.supplier_id || '');

    const list = debitNotes?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('finance.debit-notes.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            supplier_id: overrides.supplier_id ?? supplierId,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (v) => {
        setSearch(v);
        clearTimeout(window._dnSearch);
        window._dnSearch = setTimeout(() => applyFilters({ search: v }), 300);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Delete debit note "${number}"?`)) {
            router.delete(route('finance.debit-notes.destroy', id), { preserveScroll: true });
        }
    };

    const handleApply = (id) => {
        if (confirm('Apply this debit note to the linked bill?')) {
            router.post(route('finance.debit-notes.apply', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Debit Notes">
            <Head title="Debit Notes" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Finance"
                        subTitle="Debit Notes"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Debit Notes', href: route('finance.debit-notes.index') },
                        ]}
                    />
                    <a href={route('finance.debit-notes.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Debit Note
                        </Button>
                    </a>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search debit note number..."
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10"
                            />
                        </div>
                        <select
                            value={supplierId}
                            onChange={(e) => {
                                setSupplierId(e.target.value);
                                applyFilters({ supplier_id: e.target.value });
                            }}
                            className="inputClass"
                        >
                            <option value="">All Suppliers</option>
                            {suppliers.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                        <select
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                applyFilters({ status: e.target.value });
                            }}
                            className="inputClass"
                        >
                            <option value="">All Statuses</option>
                            {STATUS_OPTIONS.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-purple-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th">DN #</th>
                                    <th className="table-th">Supplier</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Bill</th>
                                    <th className="table-th text-right">Amount</th>
                                    <th className="table-th text-right">Balance</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((dn) => (
                                    <tr key={dn.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <FileText className="w-4 h-4 text-purple-600" />
                                                <p className="font-medium text-sm font-mono">
                                                    {dn.debit_note_number}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="table-td text-sm">
                                            {dn.supplier?.company_name || dn.supplier?.supplier_code || '—'}
                                        </td>
                                        <td className="table-td text-sm">
                                            {formatDisplayDate(dn.debit_note_date)}
                                        </td>
                                        <td className="table-td text-sm font-mono text-xs">
                                            {dn.bill?.bill_number || '—'}
                                        </td>
                                        <td className="table-td text-right font-medium">
                                            {dn.currency?.code} {formatNumber(dn.total_amount, 2)}
                                        </td>
                                        <td className="table-td text-right text-sm text-amber-600 font-medium">
                                            {formatNumber(dn.balance_amount, 2)}
                                        </td>
                                        <td className="table-td">
                                            <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${STATUS_STYLES[dn.status]}`}>
                                                {dn.status}
                                            </span>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end gap-2">
                                                {dn.status === 'issued' && (
                                                    <button
                                                        onClick={() => handleApply(dn.id)}
                                                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded border border-emerald-200 text-xs"
                                                        title="Apply"
                                                    >
                                                        <CheckCircle className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                                <a
                                                    href={route('finance.debit-notes.show', dn.id)}
                                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                </a>
                                                {dn.status === 'draft' && (
                                                    <a
                                                        href={route('finance.debit-notes.edit', dn.id)}
                                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200"
                                                    >
                                                        <Pencil className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                                {dn.status === 'draft' && (
                                                    <button
                                                        onClick={() => handleDelete(dn.id, dn.debit_note_number)}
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
                                        <td colSpan="8" className="px-4 py-12 text-center text-gray-500">
                                            No debit notes found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}