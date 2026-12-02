import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search, Eye, Pencil, Trash2, CheckCircle } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDisplayDate } from '@/Utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    confirmed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function GoodsReceiptsIndex({ receipts, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    const list = receipts?.data ?? [];

    const applyFilters = (o = {}) => {
        router.get(route('procurement.goods-receipts.index'), {
            search: o.search ?? search,
            status: o.status ?? status,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleDelete = (id) => {
        if (confirm('Delete this goods receipt?')) {
            router.delete(route('procurement.goods-receipts.destroy', id), { preserveScroll: true });
        }
    };

    const handleConfirm = (id) => {
        if (confirm('Confirm this goods receipt?')) {
            router.post(route('procurement.goods-receipts.confirm', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Goods Receipts">
            <Head title="Goods Receipts" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Procurement" subTitle="Goods Receipts" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Procurement', href: route('procurement.goods-receipts.index') },
                    ]} />
                    <Link href={route('procurement.goods-receipts.create')}>
                        <Button variant="primary" size="md"><Plus className="w-4 h-4 mr-1.5" /> New Receipt</Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by receipt number..."
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); clearTimeout(window._grSearch); window._grSearch = setTimeout(() => applyFilters({ search: e.target.value }), 300); }}
                                className="inputClass pl-10" />
                        </div>
                        <select value={status} onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }} className="inputClass">
                            <option value="">All Statuses</option>
                            {Object.keys(STATUS_COLORS).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-gray-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th">Receipt #</th>
                                    <th className="table-th">PO Number</th>
                                    <th className="table-th">Supplier</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Received By</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((gr) => {
                
                                    const user = gr.received_by || gr.receivedBy;
                                    const displayName = user 
                                        ? (user.name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email || 'Unknown')
                                        : '—';

                                    return (
                                        <tr key={gr.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                            <td className="table-td font-mono text-sm font-medium">{gr.receipt_number}</td>
                                            <td className="table-td text-sm font-medium text-blue-600">{gr.purchase_order?.po_number || '—'}</td>
                                            <td className="table-td text-sm">{gr.purchase_order?.supplier?.company_name || '—'}</td>
                                            <td className="table-td text-sm">{formatDisplayDate(gr.receipt_date)}</td>
                                            
                           
                                            <td className="table-td text-sm">{displayName}</td>
                                            
                                            <td className="table-td">
                                                <span className={`text-xs px-2 py-0.5 rounded capitalize font-medium ${STATUS_COLORS[gr.status]}`}>
                                                    {gr.status}
                                                </span>
                                            </td>
                                            <td className="table-td text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Link href={route('procurement.goods-receipts.show', gr.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded border border-emerald-200 dark:border-emerald-800"><Eye className="w-3.5 h-3.5" /></Link>
                                                    {gr.status === 'draft' && (
                                                        <>
                                                            <Link href={route('procurement.goods-receipts.edit', gr.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200 dark:border-blue-800"><Pencil className="w-3.5 h-3.5" /></Link>
                                                            <button onClick={() => handleConfirm(gr.id)} className="p-1.5 text-purple-600 hover:bg-purple-50 rounded border border-purple-200 dark:border-purple-800" title="Confirm"><CheckCircle className="w-3.5 h-3.5" /></button>
                                                        </>
                                                    )}
                                                    <button onClick={() => handleDelete(gr.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200 dark:border-red-800"><Trash2 className="w-3.5 h-3.5" /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                }) : (
                                    <tr><td colSpan="7" className="px-4 py-12 text-center text-gray-500">No goods receipts found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}