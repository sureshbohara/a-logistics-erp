import { Link } from '@inertiajs/react';
import { Pencil, Trash2, User } from 'lucide-react';
import { formatDate } from '@/Utils/date';

const STATUS_COLORS = {
    active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    inactive: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    terminated: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function EmployeesTable({ employees, onDelete, onStatus }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Employee</th>
                            <th className="table-th">Code</th>
                            <th className="table-th">Department</th>
                            <th className="table-th">Joining Date</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {employees.length > 0 ? employees.map((e) => {
                            const isActive = e.status === 'active';
                            
                            return (
                                <tr key={e.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                    <td className="table-td">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                                                <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900 dark:text-white text-sm">{e.first_name} {e.last_name}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{e.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{e.employee_code}</td>
                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                        {e.department?.department_name || '—'}
                                    </td>
                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                        {formatDate(e.joining_date)}
                                    </td>
                                    
                               
                                    <td className="table-td">
                                        <button 
                                            onClick={() => onStatus(e.id, e.status)} 
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isActive ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                        >
                                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                                        </button>
                                    </td>

                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link href={route('organization.employees.edit', e.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors" title="Edit">
                                                <Pencil className="w-3.5 h-3.5" />
                                            </Link>
                                            <button onClick={() => onDelete(e.id, `${e.first_name} ${e.last_name}`)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 transition-colors" title="Delete">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan="6" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                    No employees found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}