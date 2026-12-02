import { Link } from '@inertiajs/react';
import { Eye, Pencil, Trash2, FileCheck, User, Globe, Calendar } from 'lucide-react';
import { formatDisplayDate } from '@/Utils/date';
import { CUSTOMS_STATUS_OPTIONS } from '@/constants/options';

const STATUS_STYLES = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    documents_pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    documents_verified: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    declaration_submitted: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    duty_assessed: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    duty_paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    inspection_required: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    inspection_completed: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
    cleared: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    released: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    held: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    cancelled: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
};

export default function CustomsTable({ cases, onDelete, onStatus }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Case #</th>
                            <th className="table-th">Customer</th>
                            <th className="table-th">Type</th>
                            <th className="table-th">Customs Office</th>
                            <th className="table-th">Declaration Date</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {cases.length > 0 ? cases.map((c) => (
                            <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                <td className="table-td">
                                    <div className="flex items-center gap-2">
                                        <FileCheck className="w-4 h-4 text-blue-600" />
                                        <div>
                                            <p className="font-medium text-sm text-gray-900 dark:text-white font-mono">{c.case_number}</p>
                                            {c.declaration_number && <p className="text-xs text-gray-500">{c.declaration_number}</p>}
                                        </div>
                                    </div>
                                </td>
                                <td className="table-td">
                                    <div className="flex items-center gap-2">
                                        <User className="w-3.5 h-3.5 text-emerald-600" />
                                        <p className="text-sm font-medium">{c.customer?.company_name || c.customer?.contact_person || '—'}</p>
                                    </div>
                                </td>
                                <td className="table-td">
                                    <span className="inline-flex items-center gap-1 text-xs font-medium capitalize">
                                        <Globe className="w-3 h-3" /> {c.declaration_type}
                                    </span>
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">{c.customs_office || '—'}</td>
                                <td className="table-td text-xs text-gray-600 dark:text-gray-300">
                                    {c.declaration_date ? (
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3" /> {formatDisplayDate(c.declaration_date)}
                                        </span>
                                    ) : '—'}
                                </td>
                                
                                {/* ✅ यो भाग Dropdown मा बदलियो */}
                                <td className="table-td">
                                    <select
                                        value={c.status || 'draft'}
                                        onChange={(e) => onStatus(c.id, e.target.value)}
                                        className={`text-xs font-medium px-3 py-1.5 rounded-lg border-0 cursor-pointer focus:ring-2 focus:ring-blue-500 capitalize ${
                                            STATUS_STYLES[c.status] || STATUS_STYLES.draft
                                        }`}
                                    >
                                        {CUSTOMS_STATUS_OPTIONS.map((status) => (
                                            <option
                                                key={status.value}
                                                value={status.value}
                                            >
                                                {status.label}
                                            </option>
                                        ))}
                                    </select>
                                </td>

                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link href={route('customs.cases.show', c.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800">
                                            <Eye className="w-3.5 h-3.5" />
                                        </Link>
                                        <Link href={route('customs.cases.edit', c.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                                            <Pencil className="w-3.5 h-3.5" />
                                        </Link>
                                        <button onClick={() => onDelete(c.id, c.case_number)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="7" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                    <FileCheck className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                    <p className="text-sm font-medium">No customs cases found</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}