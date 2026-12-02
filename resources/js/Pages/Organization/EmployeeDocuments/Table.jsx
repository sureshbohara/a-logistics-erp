import { FileText, Pencil, Trash2, Download } from 'lucide-react';
import { formatDate } from '@/Utils/date';
import { DOCUMENT_TYPES } from '@/constants/options';

export default function EmployeeDocumentsTable({ documents, onDelete, onEdit }) {
    const getDocumentTypeLabel = (type) => {
        const found = DOCUMENT_TYPES.find(t => t.value === type);
        return found ? found.label : type?.replace('_', ' ') || '—';
    };

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Employee</th>
                            <th className="table-th">Document Type</th>
                            <th className="table-th">Document Number</th>
                            <th className="table-th">Expiry Date</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {documents.length > 0 ? documents.map((d) => (
                            <tr key={d.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                <td className="table-td font-medium text-gray-900 dark:text-white text-sm">
                                    {d.employee?.first_name} {d.employee?.last_name}
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-emerald-600 flex-shrink-0" /> 
                                    {getDocumentTypeLabel(d.document_type)}
                                </td>
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">
                                    {d.document_number || '—'}
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                    {d.expiry_date ? formatDate(d.expiry_date) : <span className="text-gray-400 italic">No Expiry</span>}
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        {d.file_key && (
                                            <a 
                                                href={`/storage/${d.file_key}`} 
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800 transition-colors" 
                                                title="View/Download"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                            </a>
                                        )}
                                        <button 
                                            onClick={() => onEdit(d)} 
                                            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors" 
                                            title="Edit"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                        <button 
                                            onClick={() => onDelete(d.id, getDocumentTypeLabel(d.document_type))} 
                                            className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 transition-colors" 
                                            title="Delete"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="5" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                    No employee documents found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}