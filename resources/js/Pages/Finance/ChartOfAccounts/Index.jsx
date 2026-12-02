import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, FolderTree, ChevronRight, ChevronDown } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormModal from './FormModal';
import { ACCOUNT_TYPES } from '@/constants/options';

const TYPE_STYLES = {
    asset:     'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    liability: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    equity:    'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    revenue:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    expense:   'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
};

export default function ChartOfAccountsIndex({ accounts, parents = [] }) {
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [expanded, setExpanded] = useState({});

    const list = accounts?.data ?? (Array.isArray(accounts) ? accounts : []);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        return list.filter((a) => {
            const matchSearch = !term || a.account_code?.toLowerCase().includes(term) || a.account_name?.toLowerCase().includes(term);
            const matchType = !typeFilter || a.account_type === typeFilter;
            return matchSearch && matchType;
        });
    }, [list, search, typeFilter]);

    const handleCreate = () => { setEditing(null); setModalOpen(true); };
    const handleEdit = (a) => { setEditing(a); setModalOpen(true); };
    const handleClose = () => { setModalOpen(false); setEditing(null); };

    const handleDelete = (id, name) => {
        if (confirm(`Delete account "${name}"?`)) {
            router.delete(route('finance.chart-of-accounts.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('finance.chart-of-accounts.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    const toggleExpand = (id) => {
        setExpanded({ ...expanded, [id]: !expanded[id] });
    };

    return (
        <AppLayout title="Chart of Accounts">
            <Head title="Chart of Accounts" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle="Chart of Accounts" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Finance', href: '#' },
                        { label: 'Chart of Accounts', href: route('finance.chart-of-accounts.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Account
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by code or name..."
                                value={search} onChange={(e) => setSearch(e.target.value)}
                                className="inputClass pl-10" />
                        </div>
                        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="inputClass">
                            <option value="">All Types</option>
                            {ACCOUNT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Account</th>
                                    <th className="table-th">Code</th>
                                    <th className="table-th">Type</th>
                                    <th className="table-th">Group</th>
                                    <th className="table-th">Opening Balance</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {filtered.length > 0 ? filtered.map((acc) => (
                                    <tr key={acc.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <FolderTree className={`w-4 h-4 ${acc.is_group ? 'text-amber-600' : 'text-gray-400'}`} />
                                                <div>
                                                    <p className="font-medium text-sm text-gray-900 dark:text-white">{acc.account_name}</p>
                                                    {acc.parent && <p className="text-xs text-gray-500">Parent: {acc.parent.account_name}</p>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="table-td font-mono text-sm">{acc.account_code}</td>
                                        <td className="table-td">
                                            <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium capitalize ${TYPE_STYLES[acc.account_type]}`}>
                                                {acc.account_type}
                                            </span>
                                        </td>
                                        <td className="table-td text-xs capitalize text-gray-600 dark:text-gray-300">
                                            {acc.account_group?.replace(/_/g, ' ')}
                                        </td>
                                        <td className="table-td text-sm font-medium">
                                            {Number(acc.opening_balance || 0).toLocaleString()} <span className="text-xs text-gray-500">({acc.opening_balance_type})</span>
                                        </td>
                                        <td className="table-td">
                                            <button onClick={() => handleStatus(acc.id, acc.is_active)}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full ${acc.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow ${acc.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                            </button>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => handleEdit(acc)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200 dark:border-blue-800">Edit</button>
                                                <button onClick={() => handleDelete(acc.id, acc.account_name)} className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200 dark:border-red-800">Delete</button>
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

            <FormModal
                isOpen={modalOpen}
                onClose={handleClose}
                editing={editing}
                parents={parents}
            />
        </AppLayout>
    );
}