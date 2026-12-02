import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Layers } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormModal from './FormModal';

export default function ExpenseCategoriesIndex({ categories, parents = [], accounts = [] }) {
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = categories?.data ?? (Array.isArray(categories) ? categories : []);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(c => c.category_code?.toLowerCase().includes(term) || c.category_name?.toLowerCase().includes(term));
    }, [list, search]);

    const handleCreate = () => { setEditing(null); setModalOpen(true); };
    const handleEdit = (c) => { setEditing(c); setModalOpen(true); };
    const handleClose = () => { setModalOpen(false); setEditing(null); };

    const handleDelete = (id, name) => {
        if (confirm(`Delete category "${name}"?`)) {
            router.delete(route('finance.expense-categories.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('finance.expense-categories.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout title="Expense Categories">
            <Head title="Expense Categories" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle="Expense Categories" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Finance', href: '#' },
                        { label: 'Expense Categories', href: route('finance.expense-categories.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Category
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by code or name..."
                            value={search} onChange={(e) => setSearch(e.target.value)}
                            className="inputClass pl-10" />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px]">
                            <thead className="bg-emerald-50">
                                <tr>
                                    <th className="table-th">Category</th>
                                    <th className="table-th">Code</th>
                                    <th className="table-th">Parent</th>
                                    <th className="table-th">Account</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {filtered.length > 0 ? filtered.map((cat) => (
                                    <tr key={cat.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <Layers className="w-4 h-4 text-blue-600" />
                                                <div>
                                                    <p className="font-medium text-sm">{cat.category_name}</p>
                                                    {cat.description && <p className="text-xs text-gray-500">{cat.description}</p>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="table-td font-mono text-sm">{cat.category_code}</td>
                                        <td className="table-td text-sm">{cat.parent?.category_name || '—'}</td>
                                        <td className="table-td text-sm">{cat.expense_account?.account_name || '—'}</td>
                                        <td className="table-td">
                                            <button onClick={() => handleStatus(cat.id, cat.is_active)}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full ${cat.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                                <span className={`inline-block h-4 w-4 rounded-full bg-white shadow ${cat.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                            </button>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => handleEdit(cat)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200 dark:border-blue-800">Edit</button>
                                                <button onClick={() => handleDelete(cat.id, cat.category_name)} className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200 dark:border-red-800">Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="6" className="px-4 py-12 text-center text-gray-500">No categories found</td></tr>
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
                accounts={accounts}
            />
        </AppLayout>
    );
}