import { Link } from '@inertiajs/react';
import { Pencil, Trash2, Building2 } from 'lucide-react';

export default function BranchesTable({ branches, onDelete, onStatus }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Branch Name</th>
                            <th className="table-th">Code</th>
                            <th className="table-th">Type</th>
                            <th className="table-th">City</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {branches.length > 0 ? branches.map((b) => {
                    
                            const isActive = String(b.status).trim().toLowerCase() === 'active';
                            
                            return (
                                <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                    <td className="table-td font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-emerald-600 flex-shrink-0" /> 
                                        {b.branch_name} 
                                        {b.is_head_office && (
                                            <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded font-semibold">HQ</span>
                                        )}
                                    </td>
                                    <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{b.branch_code}</td>
                                    <td className="table-td text-sm capitalize text-gray-600 dark:text-gray-300">{b.branch_type?.replace('_', ' ')}</td>
                                    <td className="table-td text-gray-600 dark:text-gray-300">{b.city || '—'}</td>
                                    <td className="table-td">
                                   
                                        <button 
                                            onClick={() => onStatus(b.id, b.status)} 
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isActive ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                            title={`Click to mark as ${isActive ? 'Inactive' : 'Active'}`}
                                        >
                                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                                        </button>
                                    </td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link href={route('organization.branches.edit', b.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors">
                                                <Pencil className="w-3.5 h-3.5" />
                                            </Link>
                                            <button onClick={() => onDelete(b.id, b.branch_name)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 transition-colors">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan="6" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                    No branches found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}