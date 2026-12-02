import { Pencil, Trash2, Hash, Calendar, RefreshCw } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const resetColors = {
    never: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300',
    daily: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
    monthly: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300',
    yearly: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
};

export default function NumberSequencesTable({ sequences, onDelete, onEdit }) {
    const preview = (s) => `${s.prefix ?? ''}${String(s.next_number).padStart(s.padding, '0')}${s.suffix ?? ''}`;

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[850px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Type</th>
                            <th className="table-th">Next Number</th>
                            <th className="table-th">Preview</th>
                            <th className="table-th">Reset</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {sequences.length > 0 ? sequences.map((s) => (
                            <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                <td className="table-td font-medium text-gray-900 dark:text-white uppercase">{s.sequence_type}</td>
                                <td className="table-td font-mono text-sm">{s.next_number}</td>
                                <td className="table-td">
                                    <span className="inline-flex items-center gap-1.5 font-mono text-sm text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/20 px-2.5 py-1 rounded">
                                        <Hash className="w-3.5 h-3.5" /> {preview(s)}
                                    </span>
                                </td>
                                <td className="table-td">
                                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${resetColors[s.reset_period]}`}>
                                        <RefreshCw className="w-3 h-3" /> {s.reset_period}
                                    </span>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                  
                                        <button 
                                            onClick={() => onEdit(s)} 
                                            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                        <button 
                                            onClick={() => onDelete(s.id, s.sequence_type)} 
                                            className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 transition-colors"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="5" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                    <Calendar className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                    <p className="text-sm font-medium">No sequences found</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}