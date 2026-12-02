import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Receipt, Eye, Pencil, Trash2 } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { INVOICE_STATUS_OPTIONS } from '@/constants/options';

const STATUS_STYLES = {
    draft:       'bg-gray-100 text-gray-700',
    sent:        'bg-blue-100 text-blue-700',
    partial:     'bg-amber-100 text-amber-700',
    paid:        'bg-emerald-100 text-emerald-700',
    overdue:     'bg-red-100 text-red-700',
    cancelled:   'bg-gray-200 text-gray-600',
    written_off: 'bg-purple-100 text-purple-700',
};

export default function InvoicesIndex({ invoices, filters = {}, customers = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [customerId, setCustomerId] = useState(filters.customer_id || '');

    const list = invoices?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('finance.invoices.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            customer_id: overrides.customer_id ?? customerId,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._invSearch);
        window._invSearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Delete invoice "${number}"?`)) {
            router.delete(route('finance.invoices.destroy', id), { preserveScroll: true });
        }
    };

    const handleSend = (id) => {
        router.post(route('finance.invoices.send', id), {}, { preserveScroll: true });
    };

    const handleMarkPaid = (id) => {
        if (confirm('Mark as fully paid?')) {
            router.post(route('finance.invoices.mark-paid', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Invoices">
            <Head title="Invoices (AR)" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle="Invoices (AR)" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Finance', href: '#' },
                        { label: 'Invoices', href: route('finance.invoices.index') },
                    ]} />
                    <a href={route('finance.invoices.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Invoice
                        </Button>
                    </a>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search invoice number..."
                                value={search} onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10" />
                        </div>
                        <select value={customerId}
                            onChange={(e) => { setCustomerId(e.target.value); applyFilters({ customer_id: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Customers</option>
                            {customers.map(c => <option key={c.id} value={c.id}>{c.company_name || c.contact_person}</option>)}
                        </select>
                        <select value={status}
                            onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Statuses</option>
                            {INVOICE_STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px]">
                            <thead className="bg-emerald-50">
                                <tr>
                                    <th className="table-th">Invoice #</th>
                                    <th className="table-th">Customer</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Due</th>
                                    <th className="table-th text-right">Total</th>
                                    <th className="table-th text-right">Balance</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {list.length > 0 ? list.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <Receipt className="w-4 h-4 text-blue-600" />
                                                <p className="font-medium text-sm font-mono">{inv.invoice_number}</p>
                                            </div>
                                        </td>
                                        <td className="table-td text-sm">{inv.customer?.company_name || inv.customer?.contact_person || '—'}</td>
                                        <td className="table-td text-sm">{inv.invoice_date}</td>
                                        <td className="table-td text-sm">{inv.due_date || '—'}</td>
                                        <td className="table-td text-right font-medium">
                                            {inv.currency?.code} {Number(inv.total_amount).toLocaleString()}
                                        </td>
                                        <td className="table-td text-right text-sm text-amber-600 font-medium">
                                            {Number(inv.balance_amount).toLocaleString()}
                                        </td>
                                        <td className="table-td">
                                            <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${STATUS_STYLES[inv.status]}`}>
                                                {inv.status}
                                            </span>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end gap-2">
                                                {inv.status === 'draft' && (
                                                    <button onClick={() => handleSend(inv.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200 text-xs">Send</button>
                                                )}
                                                {['sent', 'partial', 'overdue'].includes(inv.status) && (
                                                    <button onClick={() => handleMarkPaid(inv.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded border border-emerald-200 text-xs">Paid</button>
                                                )}
                                                <a href={route('finance.invoices.show', inv.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200">
                                                    <Eye className="w-3.5 h-3.5" />
                                                </a>
                                                <a href={route('finance.invoices.edit', inv.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200">
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </a>
                                                <button onClick={() => handleDelete(inv.id, inv.invoice_number)} className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200">
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="8" className="px-4 py-12 text-center text-gray-500">No invoices found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}