import { Pencil, Trash2, FileText } from 'lucide-react';

export default function HsCodesTable({ hsCodes, onDelete, onEdit, onStatus }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">HS Code</th>
                            <th className="table-th">Description</th>
                            <th className="table-th">Unit</th>
                            <th className="table-th">VAT Rate</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {hsCodes.length > 0 ? hsCodes.map((h) => (
                            <tr key={h.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                <td className="table-td font-medium text-gray-900 dark:text-white flex items-center gap-2"><FileText className="w-4 h-4 text-emerald-600" /> {h.hs_code}</td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300 truncate max-w-xs" title={h.description}>{h.description}</td>
                                <td className="table-td text-gray-600 dark:text-gray-300">{h.unit || '—'}</td>
                                <td className="table-td font-mono text-emerald-600 dark:text-emerald-400">{h.vat_rate}%</td>
                                <td className="table-td">
                                    <button onClick={() => onStatus(h.id, h.is_active)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${h.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${h.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </button>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button onClick={() => onEdit(h)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"><Pencil className="w-3.5 h-3.5" /></button>
                                        <button onClick={() => onDelete(h.id, h.hs_code)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"><Trash2 className="w-3.5 h-3.5" /></button>
                                    </div>
                                </td>
                            </tr>
                        )) : <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-500">No HS codes found</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
}