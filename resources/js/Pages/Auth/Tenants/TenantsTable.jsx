import { Link } from '@inertiajs/react';
import { Building2, Pencil, Trash2, Mail, Phone, MapPin } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function TenantsTable({ tenants, onStatusChange, onDelete }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Organization</th>
                            <th className="table-th">Code</th>
                            <th className="table-th">Contact</th>
                            <th className="table-th">Country</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {tenants.length > 0 ? (
                            tenants.map((tenant) => (
                                <tr key={tenant.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                    
                              
                                    <td className="table-td">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                                                {tenant.name?.charAt(0).toUpperCase() || 'T'}
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-900 dark:text-white text-sm">{tenant.name}</div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">{tenant.legal_name || 'No legal name'}</div>
                                            </div>
                                        </div>
                                    </td>

                                   
                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300 font-mono">
                                        {tenant.code || '—'}
                                    </td>

                          
                                    <td className="table-td">
                                        <div className="space-y-1">
                                            {tenant.email && (
                                                <div className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1">
                                                    <Mail className="w-3 h-3 text-gray-400" /> {tenant.email}
                                                </div>
                                            )}
                                            {tenant.phone && (
                                                <div className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1">
                                                    <Phone className="w-3 h-3 text-gray-400" /> {tenant.phone}
                                                </div>
                                            )}
                                            {!tenant.email && !tenant.phone && (
                                                <span className="text-xs text-gray-400">No contact</span>
                                            )}
                                        </div>
                                    </td>

                               
                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                        <div className="flex items-center gap-1">
                                            <MapPin className="w-3 h-3 text-gray-400" />
                                            {tenant.country || '—'}
                                        </div>
                                    </td>

                                  
                                    <td className="table-td">
                                        <button
                                            type="button"
                                            onClick={() => onStatusChange(tenant.id, tenant.status)}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 ${
                                                tenant.status === 'active' ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'
                                            }`}
                                        >
                                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                                tenant.status === 'active' ? 'translate-x-6' : 'translate-x-1'
                                            }`} />
                                        </button>
                                    </td>

                              
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link href={route('tenants.edit', tenant.id)}>
                                                <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </Button>
                                            </Link>
                                            <Button variant="outline" size="sm" className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => onDelete(tenant.id, tenant.name)}>
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                    <Building2 className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                    <p className="text-sm font-medium">No tenants found</p>
                                    <p className="text-xs mt-1">Try adjusting your search or add a new tenant.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}