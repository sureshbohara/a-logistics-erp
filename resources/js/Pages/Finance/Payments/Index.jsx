import React, { useState } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { 
    Plus, 
    Search, 
    CreditCard, 
    Pencil, 
    Trash2, 
    CheckCircle, 
    Eye,       
    Download  
} from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { PAYMENT_STATUS_OPTIONS, PAYMENT_DIRECTION_OPTIONS } from '@/constants/options';

const STATUS_STYLES = {
    draft:      'bg-gray-100 text-gray-700',
    confirmed:  'bg-blue-100 text-blue-700',
    reconciled: 'bg-emerald-100 text-emerald-700',
    cancelled:  'bg-red-100 text-red-700',
};

export default function PaymentsIndex({ payments, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [direction, setDirection] = useState(filters.payment_direction || '');

    const list = payments?.data ?? [];

    const applyFilters = (overrides = {}) => {
        router.get(route('finance.payments.index'), {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            payment_direction: overrides.payment_direction ?? direction,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._paySearch);
        window._paySearch = setTimeout(() => applyFilters({ search: value }), 300);
    };

    const handleDelete = (id, number) => {
        if (confirm(`Delete payment "${number}"?`)) {
            router.delete(route('finance.payments.destroy', id), { preserveScroll: true });
        }
    };

    const handleConfirm = (id) => {
        if (confirm('Are you sure you want to confirm this payment? This will generate a Journal Entry.')) {
            router.post(route('finance.payments.confirm', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title="Payments">
            <Head title="Payments" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle="Payments" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Payments', href: route('finance.payments.index') },
                    ]} />
                    <Link href={route('finance.payments.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> New Payment
                        </Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by number or reference..."
                                value={search} onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10" />
                        </div>
                        <select value={direction}
                            onChange={(e) => { setDirection(e.target.value); applyFilters({ payment_direction: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Directions</option>
                            {PAYMENT_DIRECTION_OPTIONS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                        </select>
                        <select value={status}
                            onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }}
                            className="inputClass">
                            <option value="">All Statuses</option>
                            {PAYMENT_STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-full">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20">
                                <tr>
                                    <th className="table-th">Payment #</th>
                                    <th className="table-th">Direction</th>
                                    <th className="table-th">Party</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th text-right">Amount</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((pay) => (
                                    <tr key={pay.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <CreditCard className="w-4 h-4 text-blue-600" />
                                                <p className="font-medium text-sm font-mono">{pay.payment_number}</p>
                                            </div>
                                        </td>
                                        <td className="table-td">
                                            <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${pay.payment_direction === 'inbound' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                                                {pay.payment_direction}
                                            </span>
                                        </td>
                                        <td className="table-td text-sm">
                                            {pay.customer?.company_name || pay.supplier?.company_name || '—'}
                                        </td>
                                        <td className="table-td text-sm">{pay.payment_date}</td>
                                        <td className="table-td text-right font-medium">
                                            {pay.currency?.code} {Number(pay.amount).toLocaleString()}
                                        </td>
                                        <td className="table-td">
                                            <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium capitalize ${STATUS_STYLES[pay.status]}`}>
                                                {pay.status}
                                            </span>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end gap-1.5">
                                                
                                          
                                                <a href={route('finance.payments.preview-pdf', pay.id)} target="_blank" rel="noopener noreferrer" 
                                                   className="p-1.5 text-gray-600 hover:bg-gray-50 dark:hover:bg-slate-700 rounded border border-gray-200 dark:border-slate-600" title="Preview PDF">
                                                    <Eye className="w-3.5 h-3.5" />
                                                </a>
                                                
                                            
                                                <a href={route('finance.payments.download-pdf', pay.id)} 
                                                   className="p-1.5 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded border border-indigo-200 dark:border-indigo-800" title="Download PDF">
                                                    <Download className="w-3.5 h-3.5" />
                                                </a>

                                         
                                                <Link href={route('finance.payments.edit', pay.id)} 
                                                      className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800" title="Edit">
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </Link>
                                                
                                  
                                                {pay.status === 'draft' && (
                                                    <button onClick={() => handleConfirm(pay.id)} 
                                                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800" title="Confirm & Post JE">
                                                        <CheckCircle className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                                
                                              
                                                <button onClick={() => handleDelete(pay.id, pay.payment_number)} 
                                                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800" title="Delete">
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-12 text-center text-gray-500">No payments found</td>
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