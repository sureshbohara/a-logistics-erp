import React, { useState } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { Plus, Search, Wallet, Eye, Pencil, Trash2, CheckCircle } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

export default function ExpensesIndex({ expenses, filters = {}, employees = [], categories = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [employeeId, setEmployeeId] = useState(filters.employee_id || '');

    const list = expenses?.data ?? [];

    const applyFilters = (o = {}) => {
        router.get(route('finance.expenses.index'), { search: o.search ?? search, status: o.status ?? status, employee_id: o.employee_id ?? employeeId }, { preserveState: true, preserveScroll: true });
    };

    const handleDelete = (id, number) => { if (confirm(`Delete expense "${number}"?`)) router.delete(route('finance.expenses.destroy', id), { preserveScroll: true }); };
    const handleApprove = (id) => { if (confirm('Approve this expense?')) router.post(route('finance.expenses.approve', id), {}, { preserveScroll: true }); };

    const STATUS_COLORS = { draft: 'bg-gray-100 text-gray-700', submitted: 'bg-blue-100 text-blue-700', approved: 'bg-emerald-100 text-emerald-700', rejected: 'bg-red-100 text-red-700', paid: 'bg-purple-100 text-purple-700', cancelled: 'bg-gray-200 text-gray-600' };

    return (
        <AppLayout title="Expenses">
            <Head title="Expenses" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle="Expenses" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard') }, { label: 'Expenses', href: route('finance.expenses.index') }]} />
                    <Link href={route('finance.expenses.create')}><Button variant="primary" size="md"><Plus className="w-4 h-4 mr-1.5" /> New Expense</Button></Link>
                </div>

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search expense number or description..." value={search} onChange={(e) => { setSearch(e.target.value); clearTimeout(window._expSearch); window._expSearch = setTimeout(() => applyFilters({ search: e.target.value }), 300); }} className="inputClass pl-10" />
                        </div>
                        <select value={employeeId} onChange={(e) => { setEmployeeId(e.target.value); applyFilters({ employee_id: e.target.value }); }} className="inputClass">
                            <option value="">All Employees</option>
                            {employees.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
                        </select>
                        <select value={status} onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }); }} className="inputClass">
                            <option value="">All Statuses</option>
                            {Object.keys(STATUS_COLORS).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Expense #</th>
                                    <th className="table-th">Employee</th>
                                    <th className="table-th">Category</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th text-right">Amount</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {list.length > 0 ? list.map((exp) => (
                                    <tr key={exp.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td font-mono text-sm font-medium">{exp.expense_number}</td>
                                        <td className="table-td text-sm">{exp.employee?.first_name} {exp.employee?.last_name}</td>
                                        <td className="table-td text-sm">{exp.category?.category_name || '—'}</td>
                                        <td className="table-td text-sm">{exp.expense_date}</td>
                                        <td className="table-td text-right font-medium">{exp.currency?.code} {Number(exp.amount).toLocaleString()}</td>
                                        <td className="table-td"><span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium capitalize ${STATUS_COLORS[exp.status]}`}>{exp.status}</span></td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end gap-2">
                                                {exp.status === 'submitted' && <button onClick={() => handleApprove(exp.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded border border-emerald-200" title="Approve"><CheckCircle className="w-3.5 h-3.5" /></button>}
                                                <Link href={route('finance.expenses.show', exp.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200"><Eye className="w-3.5 h-3.5" /></Link>
                                                <Link href={route('finance.expenses.edit', exp.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200"><Pencil className="w-3.5 h-3.5" /></Link>
                                                <button onClick={() => handleDelete(exp.id, exp.expense_number)} className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200"><Trash2 className="w-3.5 h-3.5" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : <tr><td colSpan="7" className="px-4 py-12 text-center text-gray-500">No expenses found</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}