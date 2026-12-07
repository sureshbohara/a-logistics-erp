import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Landmark, Pencil, Trash2, CheckCircle } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import BankDetailFormModal from './BankDetailFormModal';

export default function EmployeeBankDetailsIndex({
    details,
    employees = [],
    banks = [],
    bankAccounts = [],
    filters = {},
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [employeeId, setEmployeeId] = useState(filters.employee_id || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = details?.data ?? (Array.isArray(details) ? details : []);

    const handleSearch = (value) => {
        setSearch(value);
        clearTimeout(window._bdSearch);
        window._bdSearch = setTimeout(() => {
            router.get(route('hr.employee-bank-details.index'), {
                search: value,
                employee_id: employeeId,
            }, { preserveState: true, preserveScroll: true });
        }, 300);
    };

    const handleDelete = (id, accountNumber) => {
        if (confirm(`Delete bank account "${accountNumber}"?`)) {
            router.delete(route('hr.employee-bank-details.destroy', id), { preserveScroll: true });
        }
    };

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (detail) => { setEditing(detail); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };

    return (
        <AppLayout title="Employee Bank Details">
            <Head title="Employee Bank Details" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="HR"
                        subTitle="Employee Bank Details"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'HR', href: route('hr.employee-bank-details.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Bank Detail
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by account name or number..."
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="inputClass pl-10"
                            />
                        </div>
                        <select
                            value={employeeId}
                            onChange={(e) => {
                                setEmployeeId(e.target.value);
                                router.get(route('hr.employee-bank-details.index'), {
                                    search,
                                    employee_id: e.target.value,
                                }, { preserveState: true, preserveScroll: true });
                            }}
                            className="inputClass"
                        >
                            <option value="">All Employees</option>
                            {employees.map((e) => (
                                <option key={e.id} value={e.id}>
                                    {e.first_name} {e.last_name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Employee</th>
                                    <th className="table-th">Account Name</th>
                                    <th className="table-th">Account Number</th>
                                    <th className="table-th">Bank</th>
                                    <th className="table-th">Branch</th>
                                    <th className="table-th">Primary</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((d) => (
                                    <tr key={d.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">
                                            <p className="text-sm font-medium">
                                                {d.employee?.first_name} {d.employee?.last_name}
                                            </p>
                                            <p className="text-xs text-gray-500 font-mono">
                                                {d.employee?.employee_code}
                                            </p>
                                        </td>
                                        <td className="table-td text-sm">{d.account_name}</td>
                                        <td className="table-td text-sm font-mono">{d.account_number}</td>
                                        <td className="table-td text-sm">{d.bank?.bank_name || '—'}</td>
                                        <td className="table-td text-sm">{d.branch_name || '—'}</td>
                                        <td className="table-td">
                                            {d.is_primary && (
                                                <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
                                                    <CheckCircle className="w-3 h-3" /> Primary
                                                </span>
                                            )}
                                        </td>
                                        <td className="table-td">
                                            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                                                d.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'
                                            }`}>
                                                {d.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => handleEdit(d)}
                                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(d.id, d.account_number)}
                                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="8" className="px-4 py-12 text-center text-gray-500">
                                            <Landmark className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                            <p className="text-sm">No bank details found</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <BankDetailFormModal
                    isOpen={isModalOpen}
                    onClose={handleClose}
                    editing={editing}
                    employees={employees}
                    banks={banks}
                    bankAccounts={bankAccounts}
                />
            </div>
        </AppLayout>
    );
}