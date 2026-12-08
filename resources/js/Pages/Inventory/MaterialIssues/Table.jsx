import React from 'react';
import { Pencil, Trash2, Package, Eye, Calendar, Briefcase } from 'lucide-react';
import { Link } from '@inertiajs/react';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700',
    issued: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
};

export default function MaterialIssuesTable({ materialIssues, onDelete, onEdit }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th text-left">Issue #</th>
                            <th className="table-th text-left">Date</th>
                            <th className="table-th text-left">Warehouse</th>
                            <th className="table-th text-left">Job</th>
                            <th className="table-th text-left">Items</th>
                            <th className="table-th text-right">Total Cost</th>
                            <th className="table-th text-center">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {materialIssues.length > 0 ? materialIssues.map((m) => {
                            let totalCost = 0;
                            
                            if (m.items && Array.isArray(m.items)) {
                                totalCost = m.items.reduce((sum, i) => {
                                    return sum + parseFloat(i.total_cost || 0);
                                }, 0);
                            }

                            return (
                                <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                    <td className="table-td font-mono font-semibold text-gray-900 dark:text-white">
                                        {m.issue_number}
                                    </td>
                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {m.issue_date ? new Date(m.issue_date).toLocaleDateString() : '—'}
                                    </td>
                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                        {m.warehouse?.name || '—'}
                                    </td>
                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1">
                                        {m.job ? (
                                            <>
                                                <Briefcase className="w-3.5 h-3.5" />
                                                {m.job.job_number}
                                            </>
                                        ) : '—'}
                                    </td>
                                    <td className="table-td text-center">
                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                                            <Package className="w-3 h-3" />
                                            {m.items?.length || 0}
                                        </span>
                                    </td>
                                    <td className="table-td text-right font-semibold text-emerald-600">
                                        NPR {totalCost.toLocaleString()}
                                    </td>
                                    <td className="table-td text-center">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[m.status]}`}>
                                            {m.status}
                                        </span>
                                    </td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link
                                                href={route('inventory.material-issues.show', m.id)}
                                                className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800"
                                            >
                                                <Eye className="w-3.5 h-3.5" />
                                            </Link>
                                            
                                            {m.status === 'draft' && (
                                                <button
                                                    onClick={() => onEdit(m)}
                                                    className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                            
                                            <button
                                                onClick={() => onDelete(m.id, m.issue_number)}
                                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan="8" className="px-4 py-8 text-center text-gray-500">
                                    No material issues found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}