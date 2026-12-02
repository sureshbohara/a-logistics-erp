import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, Wallet, Download } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import ExpenseModal from '../Partials/ExpenseModal';
import { formatDisplayDate, formatNumber } from '@/utils/date';

export default function ExpensesTab({ carryingOperation, currencies = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const expenses = carryingOperation.expenses ?? [];
    const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.base_amount || e.amount || 0), 0);

    const handleDelete = (id) => {
        if (confirm('Delete this expense?')) {
            router.delete(route('transport.carrying.expenses.destroy', [carryingOperation.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-semibold">Expenses ({expenses.length})</h3>
                    <p className="text-sm text-gray-500">Total Expenses: <span className="font-bold text-purple-600">{formatNumber(totalExpenses, 2)}</span></p>
                </div>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Expense
                </Button>
            </div>

            {expenses.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-slate-700/40">
                            <tr>
                                <th className="table-th">Date</th>
                                <th className="table-th">Type</th>
                                <th className="table-th">Description</th>
                                <th className="table-th text-right">Qty</th>
                                <th className="table-th text-right">Amount</th>
                                <th className="table-th text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                            {expenses.map((e) => (
                                <tr key={e.id}>
                                    <td className="table-td text-sm">{formatDisplayDate(e.expense_date)}</td>
                                    <td className="table-td text-sm font-medium capitalize">{e.expense_type?.replace(/_/g, ' ')}</td>
                                    <td className="table-td text-sm">{e.description || '—'}</td>
                                    <td className="table-td text-right text-sm">{e.quantity ? `${formatNumber(e.quantity, 2)} ${e.unit || ''}` : '—'}</td>
                                    <td className="table-td text-right font-medium">{e.currency?.code} {formatNumber(e.amount, 2)}</td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            {e.receipt_file_key && (
                                                <a href={`/storage/${e.receipt_file_key}`} target="_blank" rel="noopener noreferrer" className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800" title="View Receipt">
                                                    <Download className="w-3.5 h-3.5" />
                                                </a>
                                            )}
                                            <button onClick={() => handleDelete(e.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Wallet className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No expenses recorded yet</p>
                </div>
            )}

            <ExpenseModal isOpen={modalOpen} onClose={() => setModalOpen(false)} carryingOperation={carryingOperation} currencies={currencies} />
        </div>
    );
}