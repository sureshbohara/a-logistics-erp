import { Pencil, Trash2, Calendar } from 'lucide-react';
import { formatDate } from '@/utils/date';

const TYPE_COLORS = { public: 'bg-blue-100 text-blue-700', festival: 'bg-purple-100 text-purple-700', company: 'bg-emerald-100 text-emerald-700', weekly: 'bg-gray-100 text-gray-700' };

export default function HolidaysTable({ holidays, onDelete, onEdit }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[700px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Holiday Name</th>
                            <th className="table-th">Date</th>
                            <th className="table-th">Type</th>
                            <th className="table-th">Paid?</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {holidays.length > 0 ? holidays.map((h) => (
                            <tr key={h.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                <td className="table-td font-medium text-gray-900 dark:text-white flex items-center gap-2"><Calendar className="w-4 h-4 text-emerald-600" /> {h.holiday_name}</td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">{formatDate(h.holiday_date)}</td>
                                <td className="table-td"><span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${TYPE_COLORS[h.holiday_type] || TYPE_COLORS.public}`}>{h.holiday_type}</span></td>
                                <td className="table-td text-sm">{h.is_paid ? 'Yes' : 'No'}</td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button onClick={() => onEdit(h)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"><Pencil className="w-3.5 h-3.5" /></button>
                                        <button onClick={() => onDelete(h.id, h.holiday_name)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"><Trash2 className="w-3.5 h-3.5" /></button>
                                    </div>
                                </td>
                            </tr>
                        )) : <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-500">No holidays found</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
}