import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search, Eye, Pencil, Trash2, CheckCircle } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    submitted: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    under_review: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    accepted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    expired: 'bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300',
};

export default function SupplierQuotationsIndex({ quotations, filters = {}, suppliers = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [supplierId, setSupplierId] = useState(filters.supplier_id || '');

    const list = quotations?.data ?? [];

    const applyFilters = (o = {}) => {
        router.get(route('procurement.supplier-quotations.index'), {
            search: o.search ?? search,
            status: o.status ?? status,
            supplier_id: o.supplier_id ?? supplierId,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleDelete = (id) => {
        if (confirm('Delete this quotation?')) {
            router.delete(route('procurement.supplier-quotations.destroy', id), { preserveScroll: true });
        }
    };

    const handleAccept = (id) => {
        if (confirm('Accept this quotation?')) {
            router.post(route('procurement.supplier-quotations.accept', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Supplier Quotations">
            <Head title="Supplier Quotations" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Procurement" subTitle="Supplier Quotations" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Procurement', href: route('procurement.supplier-quotations.index') },
                    ]} />
                    <Link href={route('procurement.supplier-quotations.create')}>
                        <Button variant="primary" size="md"><Plus className="w-4 h-4 mr-1.5" /> New Quotation</Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by quotation number..."
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); clearTimeout(window._sqSearch); window._sqSearch = setTimeout(() => applyFilters({ search: e.target.value }), 300); }}
                                className="inputClass pl-10" />
                        </div>
                        <select value={supplierId} onChange={(e) => { setSupplierId(e.target.value); applyFilters({ supplier_id: e.target.value }); }} className="inputClass">
                            <option value="">All Suppliers</option>
                            {suppliers.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                        <select value={status} onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }} className="inputClass">
                            <option value="">All Statuses</option>
                            {Object.keys(STATUS_COLORS).map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-gray-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th">Quotation #</th>
                                    <th className="table-th">Supplier</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Valid Until</th>
                                    <th className="table-th text-right">Total</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((q) => (
                                    <tr key={q.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td font-mono text-sm font-medium">{q.quotation_number}</td>
                                        <td className="table-td text-sm">{q.supplier?.company_name || '—'}</td>
                                        <td className="table-td text-sm">{formatDisplayDate(q.quotation_date)}</td>
                                        <td className="table-td text-sm">{q.valid_until ? formatDisplayDate(q.valid_until) : '—'}</td>
                                        <td className="table-td text-right text-sm font-semibold">{q.currency?.code} {formatNumber(q.total_amount, 2)}</td>
                                        <td className="table-td">
                                            <span className={`text-xs px-2 py-0.5 rounded capitalize font-medium ${STATUS_COLORS[q.status]}`}>
                                                {q.status?.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Link href={route('procurement.supplier-quotations.show', q.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded border border-emerald-200 dark:border-emerald-800"><Eye className="w-3.5 h-3.5" /></Link>
                                                <Link href={route('procurement.supplier-quotations.edit', q.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200 dark:border-blue-800"><Pencil className="w-3.5 h-3.5" /></Link>
                                                {q.status !== 'accepted' && (
                                                    <button onClick={() => handleAccept(q.id)} className="p-1.5 text-purple-600 hover:bg-purple-50 rounded border border-purple-200 dark:border-purple-800" title="Accept"><CheckCircle className="w-3.5 h-3.5" /></button>
                                                )}
                                                <button onClick={() => handleDelete(q.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200 dark:border-red-800"><Trash2 className="w-3.5 h-3.5" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="7" className="px-4 py-12 text-center text-gray-500">No quotations found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}