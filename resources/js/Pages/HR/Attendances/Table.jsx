import { Pencil, Trash2, Clock } from 'lucide-react';
import { formatDate } from '@/utils/date';

const STATUS_COLORS = {
    present: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    absent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    leave: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    holiday: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    half_day: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    late: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    remote: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300',
};

const formatTime = (datetime) => {
    if (!datetime) return '—';
    const iso = datetime instanceof Date ? datetime.toISOString() : datetime;
    const time = iso.split('T')[1];
    return time ? time.slice(0, 5) : '—';
};

export default function AttendancesTable({ attendances, onDelete, onEdit }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Employee</th>
                            <th className="table-th">Date</th>
                            <th className="table-th">Check-In</th>
                            <th className="table-th">Check-Out</th>
                            <th className="table-th">Worked</th>
                            <th className="table-th">Overtime</th>
                            <th className="table-th">Status</th>
                            <th className="table-th">Remarks</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {attendances.length > 0 ? attendances.map((a) => {
                            const emp = a.employee;
                            const label = `${emp?.first_name ?? '—'} ${emp?.last_name ?? ''} — ${formatDate(a.attendance_date)}`;
                            const overtime = Number(a.overtime_hours ?? 0);

                            return (
                                <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                    <td className="table-td">
                                        <div className="flex items-center gap-2">
                                            <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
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
                                        {formatDate(a.attendance_date) || '—'}
                                    </td>

                                    <td className="table-td text-sm text-gray-700 dark:text-gray-300 font-mono">
                                        {formatTime(a.check_in_at)}
                                    </td>

                                    <td className="table-td text-sm text-gray-700 dark:text-gray-300 font-mono">
                                        {formatTime(a.check_out_at)}
                                    </td>

                                    <td className="table-td text-sm font-mono text-gray-900 dark:text-white">
                                        {Number(a.worked_hours ?? 0).toFixed(2)} h
                                    </td>

                                  
                                    <td className="table-td text-sm font-mono">
                                        {overtime > 0 ? (
                                            <span className="text-blue-600 dark:text-blue-400 font-semibold">
                                                +{overtime.toFixed(2)} h
                                            </span>
                                        ) : (
                                            <span className="text-gray-400">—</span>
                                        )}
                                    </td>

                                    <td className="table-td">
                                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                                            STATUS_COLORS[a.status] ?? 'bg-gray-100 text-gray-700'
                                        }`}>
                                            {a.status?.replace('_', ' ')}
                                        </span>
                                    </td>

                                    <td className="table-td text-xs text-gray-500 dark:text-gray-400 max-w-[180px] truncate">
                                        {a.remarks || '—'}
                                    </td>

                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => onEdit(a)} title="Edit"
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                            <button onClick={() => onDelete(a.id, label)} title="Delete"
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
                                    No attendance records found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}