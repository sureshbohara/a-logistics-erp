import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { Plus, Search, FileText, CheckCircle, XCircle } from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_COLORS = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
    posted: 'bg-blue-100 text-blue-700',
};

export default function ProcurementExpensesIndex({ expenses, filters = {}, suppliers = [], jobs = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [supplierId, setSupplierId] = useState(filters.supplier_id || '');

    const list = expenses?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('procurement.expenses.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            supplier_id: overrides.supplier_id ?? supplierId,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this expense?')) {
            router.delete(route('procurement.expenses.destroy', id), { preserveScroll: true });
        }
    };

    const handleApprove = (id) => {
        if (confirm('Approve this procurement expense? This will create a Journal Entry.')) {
            router.post(route('procurement.expenses.approve', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Procurement Expenses">
            <Head title="Procurement Expenses" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Procurement" subTitle="Expenses" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Procurement Expenses', href: route('procurement.expenses.index') },
                    ]} />
                    <Link href={route('procurement.expenses.create')}>
                        <Button variant="primary" size="md"><Plus className="w-4 h-4 mr-1.5" /> New Expense</Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by description or type..."
                                value={search} onChange={(e) => { setSearch(e.target.value); clearTimeout(window._expSearch); window._expSearch = setTimeout(() => applyFilters({ search: e.target.value }), 300); }}
                                className="inputClass pl-10" />
                        </div>
                        <select value={supplierId} onChange={(e) => { setSupplierId(e.target.value); applyFilters({ supplier_id: e.target.value }); }} className="inputClass">
                            <option value="">All Suppliers</option>
                            {suppliers.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                        <select value={status} onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }} className="inputClass">
                            <option value="">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="posted">Posted</option>
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-full">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Expense Type</th>
                                    <th className="table-th">Supplier</th>
                                    <th className="table-th">Job / PO</th>
                                    <th className="table-th text-right">Amount</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((exp) => (
                                    <tr key={exp.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="table-td text-sm">{formatDisplayDate(exp.expense_date)}</td>
                                        <td className="table-td text-sm font-medium">{exp.expense_type}</td>
                                        <td className="table-td text-sm">{exp.supplier?.company_name || '—'}</td>
                                        <td className="table-td text-xs text-gray-500">
                                            {exp.job?.job_number && <div>Job: {exp.job.job_number}</div>}
                                            {exp.purchase_order?.po_number && <div>PO: {exp.purchase_order.po_number}</div>}
                                        </td>
                                        <td className="table-td text-right text-sm font-medium">{exp.currency?.code} {formatNumber(exp.amount, 2)}</td>
                                        <td className="table-td">
                                            <span className={`text-xs px-2 py-0.5 rounded capitalize font-medium ${STATUS_COLORS[exp.status]}`}>{exp.status}</span>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                {exp.status === 'pending' && (
                                                    <button onClick={() => handleApprove(exp.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded" title="Approve & Post JE"><CheckCircle className="w-4 h-4" /></button>
                                                )}
                                                <button onClick={() => handleDelete(exp.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Delete"><XCircle className="w-4 h-4" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="7" className="px-4 py-12 text-center text-gray-500">No procurement expenses found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}