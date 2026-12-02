import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search, FileText, CheckCircle, XCircle } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDisplayDate, formatNumber } from '@/utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700',
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
    converted: 'bg-blue-100 text-blue-700',
};

export default function PurchaseRequestsIndex({ requests, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    const list = requests?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('procurement.purchase-requests.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this request?')) {
            router.delete(route('procurement.purchase-requests.destroy', id), { preserveScroll: true });
        }
    };

    const handleApprove = (id) => {
        if (confirm('Approve this purchase request?')) {
            router.post(route('procurement.purchase-requests.approve', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Purchase Requests">
            <Head title="Purchase Requests" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb title="Procurement" subTitle="Purchase Requests" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Procurement', href: route('procurement.purchase-requests.index') },
                    ]} />

                    <Link href={route('procurement.purchase-requests.create')}>
                        <Button variant="primary" size="md"><Plus className="w-4 h-4 mr-1.5" /> New Request</Button>
                    </Link>
                    
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by request number or purpose..."
                                value={search} onChange={(e) => { setSearch(e.target.value); clearTimeout(window._prSearch); window._prSearch = setTimeout(() => applyFilters({ search: e.target.value }), 300); }}
                                className="inputClass pl-10" />
                        </div>
                        <select value={status} onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }} className="inputClass">
                            <option value="">All Statuses</option>
                            <option value="draft">Draft</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-gray-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th">Request #</th>
                                    <th className="table-th">Department</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Priority</th>
                                    <th className="table-th text-right">Est. Amount</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((pr) => (
                                    <tr key={pr.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="table-td font-mono text-sm font-medium">{pr.request_number}</td>
                                        <td className="table-td text-sm">{pr.department?.department_name || '—'}</td>
                                        <td className="table-td text-sm">{formatDisplayDate(pr.request_date)}</td>
                                        <td className="table-td">
                                            <span className={`text-xs px-2 py-0.5 rounded capitalize ${pr.priority === 'urgent' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                                                {pr.priority}
                                            </span>
                                        </td>
                                        <td className="table-td text-right text-sm font-medium">{pr.currency?.code} {formatNumber(pr.estimated_amount, 2)}</td>
                                        <td className="table-td">
                                            <span className={`text-xs px-2 py-0.5 rounded capitalize font-medium ${STATUS_COLORS[pr.status]}`}>{pr.status}</span>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Link href={route('procurement.purchase-requests.show', pr.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="View"><FileText className="w-4 h-4" /></Link>
                                                {pr.status === 'pending' && (
                                                    <button onClick={() => handleApprove(pr.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded" title="Approve"><CheckCircle className="w-4 h-4" /></button>
                                                )}
                                                <button onClick={() => handleDelete(pr.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Delete"><XCircle className="w-4 h-4" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="7" className="px-4 py-12 text-center text-gray-500">No purchase requests found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}