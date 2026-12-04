import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Landmark, Eye, Pencil, Trash2 } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

export default function BankAccountsIndex({ accounts, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const list = accounts?.data ?? (Array.isArray(accounts) ? accounts : []);
    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._accSearch);
        window._accSearch = setTimeout(() => {
            router.get(route('finance.bank-accounts.index'), { search: value }, { preserveState: true, preserveScroll: true });
        }, 300);
    };

    const handleDelete = (id, name) => {
        if (confirm(`Delete account "${name}"?`)) {
            router.delete(route('finance.bank-accounts.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('finance.bank-accounts.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };
    return (
        <AppLayout title="Bank Accounts">
            <Head title="Bank Accounts" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle="Bank Accounts" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Finance', href: '#' },
                        { label: 'Bank Accounts', href: route('finance.bank-accounts.index') },
                    ]} />
                    <a href={route('finance.bank-accounts.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> Add Account
                        </Button>
                    </a>
                </div>

                <div className="card p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name, number or IBAN..."
                            value={search} onChange={(e) => handleSearch(e.target.value)}
                            className="inputClass pl-10" />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Account</th>
                                    <th className="table-th">Bank</th>
                                    <th className="table-th">Branch</th>
                                    <th className="table-th">Currency</th>
                                    <th className="table-th text-right">Balance</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((acc) => (
                                    <tr key={acc.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <Landmark className="w-4 h-4 text-blue-600" />
                                                <div>
                                                    <p className="font-medium text-sm">{acc.account_name}</p>
                                                    <p className="text-xs text-gray-500 font-mono">{acc.account_number}</p>
                                                    {acc.is_default && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-semibold">DEFAULT</span>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="table-td text-sm">{acc.bank?.bank_name || '—'}</td>
                                        <td className="table-td text-sm">{acc.branch?.branch_name || '—'}</td>
                                        <td className="table-td font-mono text-sm">{acc.currency?.code || '—'}</td>
                                        <td className="table-td text-right font-medium">
                                            {Number(acc.current_balance || 0).toLocaleString()}
                                        </td>
                                        <td className="table-td">
                                            <button onClick={() => handleStatus(acc.id, acc.is_active)}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full ${acc.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                                <span className={`inline-block h-4 w-4 rounded-full bg-white shadow ${acc.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                            </button>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end gap-2">
                                                <a href={route('finance.bank-accounts.show', acc.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded border border-emerald-200">
                                                    <Eye className="w-3.5 h-3.5" />
                                                </a>
                                                <a href={route('finance.bank-accounts.edit', acc.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200">
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </a>
                                                <button onClick={() => handleDelete(acc.id, acc.account_name)} className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200">
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="7" className="px-4 py-12 text-center text-gray-500">No accounts found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}