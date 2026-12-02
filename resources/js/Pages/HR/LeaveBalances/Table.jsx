import { Pencil, Trash2, Wallet } from 'lucide-react';

export default function LeaveBalancesTable({ balances, onDelete, onEdit }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Employee</th>
                            <th className="table-th">Leave Type</th>
                            <th className="table-th">Year</th>
                            <th className="table-th text-right">Allocated</th>
                            <th className="table-th text-right">Used</th>
                            <th className="table-th text-right">Pending</th>
                            <th className="table-th text-right">Available</th>
                            <th className="table-th text-right">Carried Fwd</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {balances.length > 0 ? balances.map((b) => {
                            const emp = b.employee;
                            const lt = b.leaveType ?? b.leave_type;
                            const label = `${emp?.first_name ?? '—'} — ${lt?.leave_name ?? '—'} (${b.year})`;

                            return (
                                <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                    <td className="table-td">
                                        <div className="flex items-center gap-2">
                                            <Wallet className="w-4 h-4 text-emerald-600 shrink-0" />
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
                                        {lt?.leave_name ?? '—'}
                                    </td>
                                    <td className="table-td text-sm font-mono text-gray-900 dark:text-white">
                                        {b.year}
                                    </td>
                                    <td className="table-td text-sm font-mono text-right">{Number(b.allocated).toFixed(1)}</td>
                                    <td className="table-td text-sm font-mono text-right text-red-600">{Number(b.used).toFixed(1)}</td>
                                    <td className="table-td text-sm font-mono text-right text-amber-600">{Number(b.pending).toFixed(1)}</td>
                                    <td className="table-td text-sm font-mono text-right font-semibold text-emerald-600">{Number(b.available).toFixed(1)}</td>
                                    <td className="table-td text-sm font-mono text-right text-blue-600">{Number(b.carried_forward).toFixed(1)}</td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => onEdit(b)} title="Edit"
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                            <button onClick={() => onDelete(b.id, label)} title="Delete"
                                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan="9" className="px-4 py-10 text-center text-gray-500 dark:text-gray-400">
                                    No leave balances found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}