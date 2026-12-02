import { Link } from '@inertiajs/react';
import { Eye, CheckCircle, Truck, Trash2, Pencil } from 'lucide-react';
import { TRANSFER_STATUS_COLORS } from '@/constants/options';
import { formatDate } from '@/Utils/date'; 

export default function BranchTransfersTable({ transfers, onDelete, onApprove, onReceive }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Transfer No.</th>
                            <th className="table-th">From</th>
                            <th className="table-th">To</th>
                            <th className="table-th">Type</th>
                            <th className="table-th">Date</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {transfers.length > 0 ? transfers.map((t) => (
                            <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                <td className="table-td font-mono text-sm font-medium text-emerald-600 dark:text-emerald-400">
                                    {t.transfer_number}
                                </td>
                                <td className="table-td text-sm">{t.from_branch?.branch_name || '—'}</td>
                                <td className="table-td text-sm">{t.to_branch?.branch_name || '—'}</td>
                                <td className="table-td text-sm capitalize">{t.transfer_type?.replace('_', ' ')}</td>
                                
                              
                                <td className="table-td text-sm">{formatDate(t.transfer_date)}</td>
                                
                                <td className="table-td">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${TRANSFER_STATUS_COLORS[t.status] || TRANSFER_STATUS_COLORS.draft}`}>
                                        {t.status.replace('_', ' ')}
                                    </span>
                                </td>

                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link href={route('organization.branch-transfers.show', t.id)} className="p-1.5 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-700 rounded border border-gray-200 dark:border-slate-600 transition-colors" title="View Details">
                                            <Eye className="w-3.5 h-3.5" />
                                        </Link>
                                        
                                        {t.status === 'draft' && (
                                            <button onClick={() => onApprove(t.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors" title="Approve Transfer">
                                                <CheckCircle className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                        
                                        {t.status === 'approved' && (
                                            <button onClick={() => onReceive(t.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800 transition-colors" title="Mark as Received">
                                                <Truck className="w-3.5 h-3.5" />
                                            </button>
                                        )}

                                        {t.status === 'draft' && (
                                            <>
                                                <Link href={route('organization.branch-transfers.edit', t.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors" title="Edit Transfer">
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </Link>
                                                <button onClick={() => onDelete(t.id, t.transfer_number)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 transition-colors" title="Delete Transfer">
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="7" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                    No branch transfers found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}