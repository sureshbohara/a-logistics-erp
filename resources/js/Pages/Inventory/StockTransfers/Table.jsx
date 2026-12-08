import React from 'react';
import { Pencil, Trash2, Package, Eye, Calendar, ArrowRight } from 'lucide-react';
import { Link } from '@inertiajs/react';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700',
    in_transit: 'bg-blue-100 text-blue-700',
    received: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
};

export default function StockTransfersTable({ stockTransfers, onDelete, onEdit }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-blue-50 dark:bg-blue-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th text-left">Transfer #</th>
                            <th className="table-th text-left">Date</th>
                            <th className="table-th text-left">From</th>
                            <th className="table-th text-center">→</th>
                            <th className="table-th text-left">To</th>
                            <th className="table-th text-center">Items</th>
                            <th className="table-th text-center">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {stockTransfers.length > 0 ? stockTransfers.map((s) => (
                            <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                <td className="table-td font-mono font-semibold text-gray-900 dark:text-white">
                                    {s.transfer_number}
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5" />
                                    {s.transfer_date ? new Date(s.transfer_date).toLocaleDateString() : '—'}
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                    {s.from_warehouse?.name || '—'}
                                </td>
                                <td className="table-td text-center">
                                    <ArrowRight className="w-4 h-4 text-gray-400" />
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                    {s.to_warehouse?.name || '—'}
                                </td>
                                <td className="table-td text-center">
                                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                                        <Package className="w-3 h-3" />
                                        {s.items?.length || 0}
                                    </span>
                                </td>
                                <td className="table-td text-center">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[s.status]}`}>
                                        {s.status?.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link
                                            href={route('inventory.stock-transfers.show', s.id)}
                                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800"
                                        >
                                            <Eye className="w-3.5 h-3.5" />
                                        </Link>
                                        {s.status === 'draft' && (
                                            <button
                                                onClick={() => onEdit(s)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"
                                            >
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => onDelete(s.id, s.transfer_number)}
                                            className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="8" className="px-4 py-8 text-center text-gray-500">
                                    No stock transfers found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}