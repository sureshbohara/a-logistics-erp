import { Pencil, Trash2, Check, X, Calendar } from 'lucide-react';
import { formatDate } from '@/utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    cancelled: 'bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
};

export default function LeaveRequestsTable({ leaveRequests, onDelete, onEdit, onApprove, onReject }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Employee</th>
                            <th className="table-th">Leave Type</th>
                            <th className="table-th">From</th>
                            <th className="table-th">To</th>
                            <th className="table-th">Days</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {leaveRequests.length > 0 ? leaveRequests.map((l) => {
                            const emp = l.employee;
                            const leaveType = l.leaveType ?? l.leave_type; 
                            const label = `${emp?.first_name ?? '—'} ${emp?.last_name ?? ''} — ${formatDate(l.from_date)}`;
                            const isPending = l.status === 'pending';

                            return (
                                <tr key={l.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                    <td className="table-td">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
                                            <div className="min-w-0">
                                                <div className="font-medium text-gray-900 dark:text-white truncate">
                                                    {emp?.first_name} {emp?.last_name}
                                                </div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                                                    {emp?.employee_code}
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                        {leaveType?.leave_name ?? '—'}
                                    </td>

                                    <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                        {formatDate(l.from_date) || '—'}
                                    </td>

                                    <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                        {formatDate(l.to_date) || '—'}
                                    </td>

                                    <td className="table-td text-sm font-mono text-gray-900 dark:text-white">
                                        {Number(l.total_days ?? 0).toFixed(1)}
                                    </td>

                                    <td className="table-td">
                                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                                            STATUS_COLORS[l.status] ?? 'bg-gray-100 text-gray-700'
                                        }`}>
                                            {l.status}
                                        </span>
                                    </td>

                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {isPending && (
                                                <>
                                                    <button onClick={() => onApprove(l)} title="Approve"
                                                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800">
                                                        <Check className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button onClick={() => onReject(l)} title="Reject"
                                                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                                        <X className="w-3.5 h-3.5" />
                                                    </button>
                                                </>
                                            )}
                                            <button onClick={() => onEdit(l)} title="Edit"
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                            <button onClick={() => onDelete(l.id, label)} title="Delete"
                                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan="7" className="px-4 py-10 text-center text-gray-500 dark:text-gray-400">
                                    No leave requests found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}