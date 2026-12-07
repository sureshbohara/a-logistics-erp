
import React from 'react';
import { Link } from '@inertiajs/react';
import { Wallet, Eye, Trash2 } from 'lucide-react';

import { formatDate, formatCurrency } from '@/Utils/date';

const STATUS_STYLES = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',

    processing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',

    processed: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',

    paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',

    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];

export default function PayrollsTable({
    payrolls = [],
    onDelete,
}) {
    return (
        <div className="card overflow-hidden">

            <div className="overflow-x-auto">

                <table className="w-full min-w-[900px]">

                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Payroll #</th>
                            <th className="table-th">Period</th>
                            <th className="table-th">Payment Date</th>
                            <th className="table-th text-right">Gross</th>
                            <th className="table-th text-right">Deduction</th>
                            <th className="table-th text-right">Net Pay</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">

                        {payrolls.length > 0 ? (
                            payrolls.map((p) => (
                                <tr
                                    key={p.id}
                                    className="hover:bg-gray-50 dark:hover:bg-slate-700/40"
                                >

                                    {/* Payroll Number */}
                                    <td className="table-td">
                                        <div className="flex items-center gap-2">

                                            <div className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                                                <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                                            </div>

                                            <span className="font-mono font-medium text-sm">
                                                {p.payroll_number}
                                            </span>

                                        </div>
                                    </td>

                                    {/* Period */}
                                    <td className="table-td text-sm font-medium">
                                        {MONTHS[p.month - 1] || 'Unknown'} {p.year}
                                    </td>

                                    {/* Payment Date */}
                                    <td className="table-td text-sm">
                                        {formatDate(p.payment_date)}
                                    </td>

                                    {/* Gross */}
                                    <td className="table-td text-right text-sm font-medium">
                                        {formatCurrency(p.total_gross, 'NPR')}
                                    </td>

                                    {/* Deduction */}
                                    <td className="table-td text-right text-sm text-red-600">
                                        -{formatCurrency(p.total_deduction, 'NPR')}
                                    </td>

                                    {/* Net Pay */}
                                    <td className="table-td text-right text-sm font-bold text-emerald-600">
                                        {formatCurrency(p.total_net, 'NPR')}
                                    </td>

                                    {/* Status */}
                                    <td className="table-td">
                                        <span
                                            className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                                                STATUS_STYLES[p.status] ||
                                                STATUS_STYLES.draft
                                            }`}
                                        >
                                            {p.status}
                                        </span>
                                    </td>

                                    {/* Actions */}
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-1">

                                            <Link
                                                href={route('hr.payrolls.show', p.id)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"
                                                title="View Payroll"
                                            >
                                                <Eye className="w-3.5 h-3.5" />
                                            </Link>

                                            {p.status === 'draft' && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onDelete(
                                                            p.id,
                                                            p.payroll_number
                                                        )
                                                    }
                                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                                    title="Delete Payroll"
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
                                <td
                                    colSpan="8"
                                    className="px-4 py-12 text-center text-gray-500"
                                >
                                    <Wallet className="w-12 h-12 mx-auto mb-3 opacity-20" />

                                    <p className="text-sm">
                                        No payroll runs found
                                    </p>

                                    <p className="text-xs mt-1">
                                        Click "New Payroll Run" to create one
                                    </p>
                                </td>
                            </tr>
                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}
