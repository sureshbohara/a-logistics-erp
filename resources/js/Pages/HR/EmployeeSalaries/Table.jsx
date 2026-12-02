import { Pencil, Trash2, Banknote } from 'lucide-react';
import { formatDate, formatCurrency } from '@/Utils/date';

const TYPE_COLORS = {
    earning: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    deduction: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    employer_contribution: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
};

export default function EmployeeSalariesTable({ salaries, onDelete, onEdit }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[960px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Employee</th>
                            <th className="table-th">Component</th>
                            <th className="table-th">Type</th>
                            <th className="table-th">Amount</th>
                            <th className="table-th">Effective From</th>
                            <th className="table-th">Effective To</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {salaries.length > 0 ? (
                            salaries.map((s) => {
                                const emp = s.employee;
                                const comp = s.component;
                                const compType = comp?.component_type ?? 'earning';
                                const label = `${emp?.first_name ?? '—'} ${emp?.last_name ?? ''} — ${comp?.component_name ?? '—'}`;
                                const isFixed = comp?.calculation_type === 'fixed';

                                return (
                                    <tr
                                        key={s.id}
                                        className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors"
                                    >
                                        <td className="table-td">
                                            <div className="flex items-center gap-2">
                                                <Banknote className="w-4 h-4 text-emerald-600 shrink-0" />
                                                <div className="min-w-0">
                                                    <div className="font-medium text-gray-900 dark:text-white truncate">
                                                        {emp?.first_name} {emp?.last_name}
                                                    </div>
                                                    <div className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                                                        {emp?.employee_code}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="table-td">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                {comp?.component_name ?? '—'}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                                                {comp?.component_code}
                                            </div>
                                        </td>

                                        <td className="table-td">
                                            <span
                                                className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                                                    TYPE_COLORS[compType] ?? 'bg-gray-100 text-gray-700'
                                                }`}
                                            >
                                                {compType.replace('_', ' ')}
                                            </span>
                                        </td>

                                        <td className="table-td">
                                            <div className="font-mono text-sm font-semibold text-gray-900 dark:text-white">
                                                {isFixed
                                                    ? formatCurrency(s.amount)
                                                    : `${Number(s.amount).toFixed(2)} %`}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                                                {comp?.calculation_type?.replace(/_/g, ' ')}
                                            </div>
                                        </td>

                                        {/* ⬇️ date fix */}
                                        <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                            {formatDate(s.effective_from) || '—'}
                                        </td>

                                        <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                            {formatDate(s.effective_to) || '—'}
                                        </td>

                                        <td className="table-td">
                                            <span
                                                className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    s.is_active
                                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                                                        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                                                }`}
                                            >
                                                {s.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>

                                        <td className="table-td text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => onEdit(s)}
                                                    title="Edit"
                                                    className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => onDelete(s.id, label)}
                                                    title="Delete"
                                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="8" className="px-4 py-10 text-center text-gray-500 dark:text-gray-400">
                                    No salary records found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}