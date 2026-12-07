import React from 'react';
import { Link } from '@inertiajs/react';
import { Banknote, Eye, Trash2 } from 'lucide-react';
import { formatCurrency } from '@/Utils/date';

const STATUS_STYLES = {
    pending:   'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    active:    'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function EmployeeLoansTable({ loans, onDelete }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Loan #</th>
                            <th className="table-th">Employee</th>
                            <th className="table-th">Type</th>
                            <th className="table-th text-right">Principal</th>
                            <th className="table-th text-right">Paid</th>
                            <th className="table-th text-right">Remaining</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {loans.length > 0 ? loans.map((l) => (
                            <tr key={l.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                <td className="table-td">
                                    <div className="flex items-center gap-2">
                                        <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                            <Banknote className="w-3.5 h-3.5 text-blue-600" />
                                        </div>
                                        <span className="font-mono text-sm font-medium">{l.loan_number}</span>
                                    </div>
                                </td>
                                <td className="table-td">
                                    <p className="text-sm font-medium">
                                        {l.employee?.first_name} {l.employee?.last_name}
                                    </p>
                                    <p className="text-xs text-gray-500 font-mono">
                                        {l.employee?.employee_code}
                                    </p>
                                </td>
                                <td className="table-td text-sm capitalize">{l.loan_type}</td>
                                <td className="table-td text-right text-sm">
                                    {formatCurrency(l.principal_amount, 'NPR')}
                                </td>
                                <td className="table-td text-right text-sm text-emerald-600">
                                    {formatCurrency(l.paid_amount, 'NPR')}
                                </td>
                                <td className="table-td text-right text-sm font-bold text-amber-600">
                                    {formatCurrency(l.remaining_amount, 'NPR')}
                                </td>
                                <td className="table-td">
                                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[l.status]}`}>
                                        {l.status}
                                    </span>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <Link
                                            href={route('hr.employee-loans.show', l.id)}
                                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200"
                                        >
                                            <Eye className="w-3.5 h-3.5" />
                                        </Link>
                                        {l.paid_amount == 0 && (
                                            <button
                                                onClick={() => onDelete(l.id, l.loan_number)}
                                                className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="8" className="px-4 py-12 text-center text-gray-500">
                                    <Banknote className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                    <p className="text-sm">No loans found</p>
                                    <p className="text-xs mt-1">Click "New Loan" to create one</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}