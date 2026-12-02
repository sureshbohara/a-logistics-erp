import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search, FileText, Eye, Pencil, Trash2, CheckCircle } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    received: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    partial: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    overdue: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    cancelled: 'bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300',
};

export default function BillsIndex({ bills, filters = {}, suppliers = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [supplierId, setSupplierId] = useState(filters.supplier_id || '');

    const list = bills?.data ?? [];

    const applyFilters = (o = {}) => {
        router.get(route('finance.bills.index'), {
            search: o.search ?? search,
            status: o.status ?? status,
            supplier_id: o.supplier_id ?? supplierId,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleDelete = (id, number) => {
        if (confirm(`Are you sure you want to delete bill "${number}"?`)) {
            router.delete(route('finance.bills.destroy', id), { preserveScroll: true });
        }
    };

    const handleMarkPaid = (id) => {
        if (confirm('Mark this bill as fully paid?')) {
            router.post(route('finance.bills.mark-paid', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Bills (AP)">
            <Head title="Bills (AP)" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle="Bills (AP)" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Bills', href: route('finance.bills.index') },
                    ]} />
                    <Link href={route('finance.bills.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Bill
                        </Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by bill number or supplier..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    clearTimeout(window._billSearch);
                                    window._billSearch = setTimeout(() => applyFilters({ search: e.target.value }), 300);
                                }}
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
                            {Object.keys(STATUS_COLORS).map(s => (
                                <option key={s} value={s}>{s.replace('_', ' ')}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px]">
                            <thead className="bg-gray-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th text-left">Bill #</th>
                                    <th className="table-th text-left">Supplier</th>
                                    <th className="table-th text-left">Date</th>
                                    <th className="table-th text-left">Due Date</th>
                                    <th className="table-th text-right">Total Amount</th>
                                    <th className="table-th text-right">Balance</th>
                                    <th className="table-th text-left">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((bill) => (
                                    <tr key={bill.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <FileText className="w-4 h-4 text-emerald-600" />
                                                <span className="font-mono text-sm font-medium">{bill.bill_number}</span>
                                            </div>
                                        </td>
                                        <td className="table-td text-sm">{bill.supplier?.company_name || '—'}</td>
                                        <td className="table-td text-sm">{formatDisplayDate(bill.bill_date)}</td>
                                        <td className="table-td text-sm">{bill.due_date ? formatDisplayDate(bill.due_date) : '—'}</td>
                                        <td className="table-td text-right font-semibold">
                                            {bill.currency?.code} {formatNumber(bill.total_amount, 2)}
                                        </td>
                                        <td className="table-td text-right">
                                            <span className={`font-semibold ${bill.balance_amount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                                {bill.currency?.code} {formatNumber(bill.balance_amount, 2)}
                                            </span>
                                        </td>
                                        <td className="table-td">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[bill.status]}`}>
                                                {bill.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Link
                                                    href={route('finance.bills.show', bill.id)}
                                                    className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800"
                                                    title="View"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                </Link>
                                                <Link
                                                    href={route('finance.bills.edit', bill.id)}
                                                    className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"
                                                    title="Edit"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </Link>
                                                {['received', 'partial', 'overdue'].includes(bill.status) && (
                                                    <button
                                                        onClick={() => handleMarkPaid(bill.id)}
                                                        className="p-1.5 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded border border-purple-200 dark:border-purple-800"
                                                        title="Mark as Paid"
                                                    >
                                                        <CheckCircle className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(bill.id, bill.bill_number)}
                                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="8" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                            <FileText className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                            <p className="text-sm font-medium">No bills found</p>
                                            <p className="text-xs mt-1">Create your first bill to get started.</p>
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