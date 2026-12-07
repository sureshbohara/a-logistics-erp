import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, Wallet, Download, Pencil } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import PaymentModal from '../Partials/PaymentModal';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_STYLES = {
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    failed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    refunded: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
};

export default function PaymentsTab({ customsCase, currencies = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingPayment, setEditingPayment] = useState(null);

    const payments = customsCase.payments ?? [];
    const total = payments.reduce((sum, p) => sum + Number(p.base_amount || 0), 0);

    const handleDelete = (id) => {
        if (confirm('Delete this payment?')) {
            router.delete(route('customs.cases.payments.destroy', [customsCase.id, id]), { preserveScroll: true });
        }
    };


    const handleEdit = (payment) => {
        setEditingPayment(payment);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setEditingPayment(null);
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-semibold">Payments ({payments.length})</h3>
                    <p className="text-sm text-gray-500">
                        Total: <span className="font-bold text-emerald-600">{formatNumber(total, 2)}</span>
                    </p>
                </div>
                <Button size="sm" onClick={() => { setEditingPayment(null); setModalOpen(true); }}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Payment
                </Button>
            </div>

            {payments.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-slate-700/40">
                            <tr>
                                <th className="table-th">Type</th>
                                <th className="table-th">Reference</th>
                                <th className="table-th">Date</th>
                                <th className="table-th text-right">Amount</th>
                                <th className="table-th">Status</th>
                                <th className="table-th text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                            {payments.map((p) => (
                                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/20 transition-colors">
                                    <td className="table-td font-medium text-sm capitalize">
                                        {p.payment_type?.replace(/_/g, ' ')}
                                    </td>
                                    <td className="table-td text-sm font-mono">{p.payment_reference || '—'}</td>
                                    <td className="table-td text-sm">{formatDisplayDate(p.payment_date)}</td>
                                    <td className="table-td text-right font-medium">
                                        {p.currency?.code} {formatNumber(p.amount, 2)}
                                    </td>
                                    <td className="table-td">
                                        <span className={`text-xs px-2 py-0.5 rounded capitalize font-medium ${STATUS_STYLES[p.payment_status]}`}>
                                            {p.payment_status}
                                        </span>
                                    </td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            {p.receipt_file_key && (
                                                <a
                                                    href={`/storage/${p.receipt_file_key}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors"
                                                    title="View/Download Receipt"
                                                >
                                                    <Download className="w-3.5 h-3.5" />
                                                </a>
                                            )}

                                            {/* Edit button */}
                                            <button
                                                onClick={() => handleEdit(p)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 transition-colors"
                                                title="Edit Payment"
                                            >
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>

                                            <button
                                                onClick={() => handleDelete(p.id)}
                                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 transition-colors"
                                                title="Delete Payment"
                                            >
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
                    <p className="text-sm">No payments yet</p>
                    <p className="text-xs mt-1">Click "Add Payment" to record a transaction.</p>
                </div>
            )}

            <PaymentModal
                isOpen={modalOpen}
                onClose={handleCloseModal}
                customsCase={customsCase}
                currencies={currencies}
                payment={editingPayment}
            />
        </div>
    );
}