import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search, FileText, Eye, Pencil, Trash2, CheckCircle, RotateCcw } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    posted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    reversed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    cancelled: 'bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300',
};

export default function JournalEntriesIndex({ entries, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    const list = entries?.data ?? [];

    const applyFilters = (o = {}) => {
        router.get(route('finance.journal-entries.index'), {
            search: o.search ?? search,
            status: o.status ?? status,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleDelete = (id, number) => {
        if (confirm(`Are you sure you want to delete journal entry "${number}"?`)) {
            router.delete(route('finance.journal-entries.destroy', id), { preserveScroll: true });
        }
    };

    const handlePost = (id) => {
        if (confirm('Post this journal entry? This action cannot be undone.')) {
            router.post(route('finance.journal-entries.post', id), {}, { preserveScroll: true });
        }
    };

    const handleReverse = (id) => {
        if (confirm('Reverse this journal entry? A new reversing entry will be created.')) {
            router.post(route('finance.journal-entries.reverse', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Journal Entries">
            <Head title="Journal Entries" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle="Journal Entries" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Journal Entries', href: route('finance.journal-entries.index') },
                    ]} />
                    <Link href={route('finance.journal-entries.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Entry
                        </Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by entry number or description..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    clearTimeout(window._jeSearch);
                                    window._jeSearch = setTimeout(() => applyFilters({ search: e.target.value }), 300);
                                }}
                                className="inputClass pl-10"
                            />
                        </div>
                        <select
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                applyFilters({ status: e.target.value });
                            }}
                            className="inputClass"
                        >
                            <option value="">All Statuses</option>
                            {Object.keys(STATUS_COLORS).map(s => (
                                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th">Entry #</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Description</th>
                                    <th className="table-th">Total Debit</th>
                                    <th className="table-th">Total Credit</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((entry) => {
                                    const isBalanced = Math.abs(entry.total_debit - entry.total_credit) < 0.01;

                                    return (
                                        <tr key={entry.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">

                                            <td className="table-td">
                                                <div className="flex items-center gap-2">
                                                    <FileText className="w-4 h-4 text-indigo-600" />
                                                    <span className="font-mono text-sm font-medium">{entry.entry_number}</span>
                                                </div>
                                            </td>

                                            <td className="table-td text-sm">{formatDisplayDate(entry.entry_date)}</td>
                                            <td className="table-td text-sm">{entry.description}</td>

                                           <td className="table-td">
                                                <span className={`font-semibold ${isBalanced ? 'text-emerald-600' : 'text-red-600'}`}>
                                                    {formatNumber(entry.total_debit, 2)}
                                                </span>
                                            </td>
                                           <td className="table-td">
                                                <span className={`font-semibold ${isBalanced ? 'text-emerald-600' : 'text-red-600'}`}>
                                                    {formatNumber(entry.total_credit, 2)}
                                                </span>
                                            </td>
                                            <td className="table-td">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[entry.status]}`}>
                                                    {entry.status}
                                                </span>
                                            </td>

                                           <td className="table-td">
                                                <div className="flex items-center">
                                                    <Link href={route('finance.journal-entries.show', entry.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800" title="View">
                                                        <Eye className="w-3.5 h-3.5" />
                                                    </Link>
                                                    {entry.status === 'draft' && (
                                                        <>
                                                            <Link href={route('finance.journal-entries.edit', entry.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800" title="Edit">
                                                                <Pencil className="w-3.5 h-3.5" />
                                                            </Link>
                                                            <button onClick={() => handlePost(entry.id)} className="p-1.5 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded border border-purple-200 dark:border-purple-800" title="Post">
                                                                <CheckCircle className="w-3.5 h-3.5" />
                                                            </button>
                                                        </>
                                                    )}
                                                    {entry.status === 'posted' && (
                                                        <button onClick={() => handleReverse(entry.id)} className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded border border-amber-200 dark:border-amber-800" title="Reverse">
                                                            <RotateCcw className="w-3.5 h-3.5" />
                                                        </button>
                                                    )}
                                                    {entry.status === 'draft' && (
                                                        <button onClick={() => handleDelete(entry.id, entry.entry_number)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800" title="Delete">
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>

                                        </tr>
                                    );
                                }) : (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                            <FileText className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                            <p className="text-sm font-medium">No journal entries found</p>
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