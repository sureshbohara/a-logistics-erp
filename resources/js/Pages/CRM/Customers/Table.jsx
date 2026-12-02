import { Link } from '@inertiajs/react';
import { Pencil, Trash2, Eye, Users, Mail, Phone } from 'lucide-react';

const STATUS_STYLES = {
    active:      'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    inactive:    'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    blacklisted: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function CustomersTable({ customers, onDelete, onStatus }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Customer</th>
                            <th className="table-th">Code</th>
                            <th className="table-th">Contact</th>
                            <th className="table-th">Type</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {customers.length > 0 ? customers.map((c) => (
                            <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                <td className="table-td">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                                            {c.company_name?.charAt(0).toUpperCase() || c.contact_person?.charAt(0).toUpperCase() || 'C'}
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-900 dark:text-white text-sm">
                                                {c.company_name || c.contact_person || '—'}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">{c.contact_person || '—'}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{c.customer_code}</td>
                                <td className="table-td">
                                    <div className="space-y-0.5">
                                        {c.email && <div className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1"><Mail className="w-3 h-3" /> {c.email}</div>}
                                        {c.phone && <div className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1"><Phone className="w-3 h-3" /> {c.phone}</div>}
                                    </div>
                                </td>
                                <td className="table-td text-sm capitalize text-gray-600 dark:text-gray-300">{c.customer_type}</td>
                                <td className="table-td">
                                    <button onClick={() => onStatus(c.id, c.status)}
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[c.status] || STATUS_STYLES.inactive}`}>
                                        {c.status}
                                    </button>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link href={route('crm.customers.show', c.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800 transition-colors" title="View">
                                            <Eye className="w-3.5 h-3.5" />
                                        </Link>
                                        <Link href={route('crm.customers.edit', c.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors" title="Edit">
                                            <Pencil className="w-3.5 h-3.5" />
                                        </Link>
                                        <button onClick={() => onDelete(c.id, c.company_name || c.contact_person)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 transition-colors" title="Delete">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="6" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                    <Users className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                    <p className="text-sm font-medium">No customers found</p>
                                    <p className="text-xs mt-1">Add your first customer to get started.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}