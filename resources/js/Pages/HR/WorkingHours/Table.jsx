import { Pencil, Sun, Calendar } from 'lucide-react';
import { DAY_LABELS } from '@/constants/options';

const fmtTime = (t) => (t ? t.slice(0, 5) : '—');

export default function WorkingHoursTable({ workingHours, onEdit }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Day</th>
                            <th className="table-th">Start Time</th>
                            <th className="table-th">End Time</th>
                            <th className="table-th">Working Day</th>
                            <th className="table-th">Half Day</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {workingHours.length > 0 ? workingHours.map((w) => {
                            const meta = DAY_LABELS[w.day_of_week] ?? {
                                label: w.day_of_week,
                                short: w.day_of_week,
                            };
                            const isWeekend = !w.is_working_day;

                            return (
                                <tr key={w.id}
                                    className={`hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors ${
                                        isWeekend ? 'bg-gray-50/50 dark:bg-slate-800/40' : ''
                                    }`}>
                                    <td className="table-td">
                                        <div className="flex items-center gap-2">
                                            {isWeekend
                                                ? <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                                                : <Sun className="w-4 h-4 text-emerald-600 shrink-0" />}
                                            <span className="font-medium text-gray-900 dark:text-white">
                                                {meta.label}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="table-td text-sm font-mono text-gray-700 dark:text-gray-300">
                                        {fmtTime(w.start_time)}
                                    </td>

                                    <td className="table-td text-sm font-mono text-gray-700 dark:text-gray-300">
                                        {fmtTime(w.end_time)}
                                    </td>

                                    <td className="table-td">
                                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            w.is_working_day
                                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                                                : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                                        }`}>
                                            {w.is_working_day ? 'Working' : 'Off'}
                                        </span>
                                    </td>

                                    <td className="table-td">
                                        {w.is_working_day && w.is_half_day ? (
                                            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                                                Half Day
                                            </span>
                                        ) : (
                                            <span className="text-xs text-gray-400">—</span>
                                        )}
                                    </td>

                                    <td className="table-td text-right">
                                        <button onClick={() => onEdit(w)} title="Edit"
                                            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                                            <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan="6" className="px-4 py-10 text-center text-gray-500 dark:text-gray-400">
                                    No working hours configured.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}