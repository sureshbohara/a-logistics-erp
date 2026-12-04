import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { Wallet, Pencil, Trash2, Printer, User, Calendar, FileText, CheckCircle } from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700', submitted: 'bg-blue-100 text-blue-700',
    approved: 'bg-emerald-100 text-emerald-700', rejected: 'bg-red-100 text-red-700',
    paid: 'bg-purple-100 text-purple-700', cancelled: 'bg-gray-200 text-gray-600',
};

export default function ExpenseShow({ expense }) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this expense?')) {
            router.delete(route('finance.expenses.destroy', expense.id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout title={`Expense ${expense.expense_number}`}>
            <Head title={`Expense ${expense.expense_number}`} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle={`Expense ${expense.expense_number}`} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Expenses', href: route('finance.expenses.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Button variant="secondary" size="md" onClick={() => window.print()}><Printer className="w-4 h-4 mr-1.5" /> Print</Button>
                        {expense.status === 'draft' && (
                            <Link href={route('finance.expenses.edit', expense.id)}><Button variant="primary" size="md"><Pencil className="w-4 h-4 mr-1.5" /> Edit</Button></Link>
                        )}
                        <Button variant="danger" size="md" onClick={handleDelete}><Trash2 className="w-4 h-4 mr-1.5" /> Delete</Button>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                        <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white flex-shrink-0">
                                <Wallet className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{expense.expense_number}</h1>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[expense.status]}`}>
                                        {expense.status}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                    <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-gray-400" /> {expense.employee?.first_name} {expense.employee?.last_name}</span>
                                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-400" /> Date: {formatDisplayDate(expense.expense_date)}</span>
                                    {expense.approved_by && <span className="flex items-center gap-1.5 text-emerald-600"><CheckCircle className="w-4 h-4" /> Approved by {expense.approved_by?.name}</span>}
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Amount</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white">{expense.currency?.code} {formatNumber(expense.amount, 2)}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Expense Items</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-slate-700/40">
                                        <tr>
                                            <th className="table-th text-left">Description</th>
                                            <th className="table-th text-right">Qty</th>
                                            <th className="table-th text-right">Unit</th>
                                            <th className="table-th text-right">Unit Price</th>
                                            <th className="table-th text-right">Total</th>
                                            <th className="table-th text-left">Receipt #</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {expense.items?.map((item, i) => (
                                            <tr key={item.id || i}>
                                                <td className="table-td">
                                                    <div className="font-medium">{item.item_description}</div>
                                                    {item.remarks && <div className="text-xs text-gray-500">{item.remarks}</div>}
                                                </td>
                                                <td className="table-td text-right">{formatNumber(item.quantity, 2)}</td>
                                                <td className="table-td text-right">{item.unit}</td>
                                                <td className="table-td text-right">{formatNumber(item.unit_price, 2)}</td>
                                                <td className="table-td text-right font-semibold">{formatNumber(item.total, 2)}</td>
                                                <td className="table-td text-sm font-mono">{item.receipt_number || '—'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="bg-gray-50 dark:bg-slate-700/40 font-semibold">
                                        <tr>
                                            <td colSpan="4" className="table-td text-right text-lg">Grand Total:</td>
                                            <td className="table-td text-right text-lg text-amber-600 dark:text-amber-400">{formatNumber(expense.amount, 2)}</td>
                                            <td></td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="card p-6">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">Expense Details</h3>
                            <dl className="space-y-3 text-sm">
                         
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Category</dt>
                                    <dd className="font-medium">{expense.category?.category_name || '—'}</dd>
                                </div>
                                
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Department</dt>
                                    <dd className="font-medium">{expense.department?.department_name || '—'}</dd>
                                </div>
                                
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Branch</dt>
                                    <dd className="font-medium">{expense.branch?.branch_name || '—'}</dd>
                                </div>
                                
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Expense Type</dt>
                                    <dd className="font-medium capitalize">{expense.expense_type}</dd>
                                </div>
                                
                                {expense.job && (
                                    <div className="flex justify-between">
                                        <dt className="text-gray-500">Linked Job</dt>
                                        <dd className="font-medium text-blue-600">{expense.job.job_number}</dd>
                                    </div>
                                )}
                                
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Currency</dt>
                                    <dd className="font-medium">{expense.currency?.code} (Rate: {expense.exchange_rate})</dd>
                                </div>
                                
                                {expense.description && (
                                    <div className="pt-3 border-t border-gray-200 dark:border-slate-700">
                                        <dt className="text-gray-500 mb-1">Overall Description</dt>
                                        <dd className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">{expense.description}</dd>
                                    </div>
                                )}
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}