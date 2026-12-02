import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search, FileText, CheckCircle, XCircle, Send } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDisplayDate, formatNumber } from '@/utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700',
    pending_approval: 'bg-amber-100 text-amber-700',
    approved: 'bg-blue-100 text-blue-700',
    sent: 'bg-purple-100 text-purple-700',
    partial_received: 'bg-cyan-100 text-cyan-700',
    received: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
};

export default function PurchaseOrdersIndex({ orders, filters = {}, suppliers = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [supplierId, setSupplierId] = useState(filters.supplier_id || '');

    const list = orders?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('procurement.purchase-orders.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            supplier_id: overrides.supplier_id ?? supplierId,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this PO?')) {
            router.delete(route('procurement.purchase-orders.destroy', id), { preserveScroll: true });
        }
    };

    const handleApprove = (id) => {
        if (confirm('Approve this Purchase Order?')) {
            router.post(route('procurement.purchase-orders.approve', id), {}, { preserveScroll: true });
        }
    };

    const handleSend = (id) => {
        if (confirm('Mark this PO as sent to supplier?')) {
            router.post(route('procurement.purchase-orders.send', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Purchase Orders">
            <Head title="Purchase Orders" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Procurement" subTitle="Purchase Orders" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Purchase Orders', href: route('procurement.purchase-orders.index') },
                    ]} />
                    <Link href={route('procurement.purchase-orders.create')}>
                        <Button variant="primary" size="md"><Plus className="w-4 h-4 mr-1.5" /> New PO</Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by PO number..."
                                value={search} onChange={(e) => { setSearch(e.target.value); clearTimeout(window._poSearch); window._poSearch = setTimeout(() => applyFilters({ search: e.target.value }), 300); }}
                                className="inputClass pl-10" />
                        </div>
                        <select value={supplierId} onChange={(e) => { setSupplierId(e.target.value); applyFilters({ supplier_id: e.target.value }); }} className="inputClass">
                            <option value="">All Suppliers</option>
                            {suppliers.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                        <select value={status} onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }} className="inputClass">
                            <option value="">All Statuses</option>
                            <option value="draft">Draft</option>
                            <option value="pending_approval">Pending Approval</option>
                            <option value="approved">Approved</option>
                            <option value="sent">Sent</option>
                            <option value="received">Received</option>
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-gray-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th">PO Number</th>
                                    <th className="table-th">Supplier</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th text-right">Total Amount</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((po) => (
                                    <tr key={po.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="table-td font-mono text-sm font-medium">{po.po_number}</td>
                                        <td className="table-td text-sm">{po.supplier?.company_name || '—'}</td>
                                        <td className="table-td text-sm">{formatDisplayDate(po.order_date)}</td>
                                        <td className="table-td text-right text-sm font-medium">{po.currency?.code} {formatNumber(po.total_amount, 2)}</td>
                                        <td className="table-td">
                                            <span className={`text-xs px-2 py-0.5 rounded capitalize font-medium ${STATUS_COLORS[po.status]}`}>{po.status.replace('_', ' ')}</span>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Link href={route('procurement.purchase-orders.show', po.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="View"><FileText className="w-4 h-4" /></Link>
                                                {po.status === 'pending_approval' && (
                                                    <button onClick={() => handleApprove(po.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded" title="Approve"><CheckCircle className="w-4 h-4" /></button>
                                                )}
                                                {po.status === 'approved' && (
                                                    <button onClick={() => handleSend(po.id)} className="p-1.5 text-purple-600 hover:bg-purple-50 rounded" title="Send to Supplier"><Send className="w-4 h-4" /></button>
                                                )}
                                                <button onClick={() => handleDelete(po.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Delete"><XCircle className="w-4 h-4" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="6" className="px-4 py-12 text-center text-gray-500">No purchase orders found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}