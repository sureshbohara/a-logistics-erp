import { Link } from '@inertiajs/react';
import { Pencil, Trash2, Eye, UserPlus, Mail, Phone, Truck } from 'lucide-react';

const STATUS_STYLES = {
    active:    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    inactive:  'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    suspended: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function SuppliersTable({ suppliers, onDelete, onStatus }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Supplier</th>
                            <th className="table-th">Code</th>
                            <th className="table-th">Contact</th>
                            <th className="table-th">Type</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {suppliers.length > 0 ? suppliers.map((s) => (
                            <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                <td className="table-td">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                                            {s.company_name?.charAt(0).toUpperCase() || 'S'}
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-900 dark:text-white text-sm">{s.company_name || '—'}</div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">{s.contact_person || '—'}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{s.supplier_code}</td>
                                <td className="table-td">
                                    <div className="space-y-0.5">
                                        {s.email && <div className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1"><Mail className="w-3 h-3" /> {s.email}</div>}
                                        {s.phone && <div className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1"><Phone className="w-3 h-3" /> {s.phone}</div>}
                                    </div>
                                </td>
                                <td className="table-td">
                                    <span className="inline-flex items-center gap-1 text-xs capitalize text-gray-700 dark:text-gray-300">
                                        <Truck className="w-3 h-3" /> {s.supplier_type?.replace(/_/g, ' ')}
                                    </span>
                                </td>
                                <td className="table-td">
                                    <button onClick={() => onStatus(s.id, s.status)}
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[s.status] || STATUS_STYLES.inactive}`}>
                                        {s.status}
                                    </button>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link href={route('crm.suppliers.show', s.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800 transition-colors">
                                            <Eye className="w-3.5 h-3.5" />
                                        </Link>
                                        <Link href={route('crm.suppliers.edit', s.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors">
                                            <Pencil className="w-3.5 h-3.5" />
                                        </Link>
                                        <button onClick={() => onDelete(s.id, s.company_name)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 transition-colors">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="6" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                    <UserPlus className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                    <p className="text-sm font-medium">No suppliers found</p>
                                    <p className="text-xs mt-1">Add your first supplier to get started.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}