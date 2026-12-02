import { Pencil, Trash2, DollarSign } from 'lucide-react';

const TYPE_COLORS = {
    earning: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    deduction: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    employer_contribution: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
};

export default function SalaryComponentsTable({ components, onDelete, onEdit, onStatus }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Code</th>
                            <th className="table-th">Component Name</th>
                            <th className="table-th">Type</th>
                            <th className="table-th">Calculation</th>
                            <th className="table-th">Default Value</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {components.length > 0 ? components.map((c) => (
                            <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{c.component_code}</td>
                                <td className="table-td font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                    <DollarSign className="w-4 h-4 text-emerald-600" /> {c.component_name}
                                </td>
                                <td className="table-td">
                                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${TYPE_COLORS[c.component_type]}`}>
                                        {c.component_type.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300 capitalize">{c.calculation_type.replace('_', ' ')}</td>
                                <td className="table-td font-mono text-sm text-gray-900 dark:text-white">{Number(c.default_value).toFixed(2)}</td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button onClick={() => onEdit(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                                            <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                        <button onClick={() => onDelete(c.id, c.component_name)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan="7" className="px-4 py-8 text-center text-gray-500">No salary components found</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}