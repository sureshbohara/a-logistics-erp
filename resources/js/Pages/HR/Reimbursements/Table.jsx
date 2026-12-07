import React from 'react';
import { Link } from '@inertiajs/react';
import { Receipt, Eye, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { formatDate, formatCurrency } from '@/Utils/date';

const STATUS_STYLES = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    approved: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
};

export default function ReimbursementsTable({ reimbursements, onApprove, onReject, onDelete }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Reimbursement #</th>
                            <th className="table-th">Employee</th>
                            <th className="table-th">Type</th>
                            <th className="table-th">Expense Date</th>
                            <th className="table-th text-right">Amount</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {reimbursements.length > 0 ? (
                            reimbursements.map((r) => (
                                <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                    <td className="table-td">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                                                <Receipt className="w-3.5 h-3.5 text-emerald-600" />
                                            </div>
                                            <span className="font-mono font-medium text-sm">
                                                {r.reimbursement_number}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="table-td">
                                        <p className="text-sm font-medium">
                                            {r.employee?.first_name} {r.employee?.last_name}
                                        </p>
                                        <p className="text-xs text-gray-500 font-mono">
                                            {r.employee?.employee_code}
                                        </p>
                                    </td>
                                    <td className="table-td text-sm capitalize">
                                        {r.reimbursement_type?.replace('_', ' ')}
                                    </td>
                                    <td className="table-td text-sm">
                                        {formatDate(r.expense_date)}
                                    </td>
                                    <td className="table-td text-right text-sm font-medium">
                                        {formatCurrency(r.amount, r.currency?.code || 'NPR')}
                                    </td>
                                    <td className="table-td">
                                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[r.status] || STATUS_STYLES.draft}`}>
                                            {r.status}
                                        </span>
                                    </td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            <Link
                                                href={route('hr.reimbursements.show', r.id)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"
                                                title="View"
                                            >
                                                <Eye className="w-3.5 h-3.5" />
                                            </Link>

                                            {r.status === 'pending' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => onApprove(r.id)}
                                                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800"
                                                        title="Approve"
                                                    >
                                                        <CheckCircle className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => onReject(r.id)}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                                        title="Reject"
                                                    >
                                                        <XCircle className="w-3.5 h-3.5" />
                                                    </button>
                                                </>
                                            )}

                                            {(r.status === 'draft' || r.status === 'rejected') && (
                                                <button
                                                    type="button"
                                                    onClick={() => onDelete(r.id)}
                                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" className="px-4 py-12 text-center text-gray-500">
                                    <Receipt className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                    <p className="text-sm">No reimbursements found</p>
                                    <p className="text-xs mt-1">Click "New Reimbursement" to create one</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}