import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, Wallet, CheckCircle, Pencil } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import CostModal from '../Partials/CostModal';
import { formatDisplayDate, formatCurrency } from '@/Utils/date';
import { COST_STATUS_COLORS } from '@/constants/options';

export default function CostsTab({ shipment, suppliers = [], currencies = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingCost, setEditingCost] = useState(null);

    const costs = shipment.freight_costs ?? shipment.freightCosts ?? [];
    const total = costs.reduce((sum, c) => sum + Number(c.base_amount || c.amount || 0), 0);
    const currencyCode = shipment.currency?.code || 'USD';

    const handleDelete = (id) => {
        if (confirm('Delete this cost?')) {
            router.delete(route('shipment.costs.destroy', { shipment: shipment.id, cost: id }), { preserveScroll: true });
        }
    };

    const handleApprove = (id) => {
        if (confirm('Approve this cost?')) {
            router.post(
                route('shipment.costs.approve', { shipment: shipment.id, cost: id }),
                {},
                { preserveScroll: true }
            );
        }
    };


    const handleEdit = (cost) => {
        setEditingCost(cost);
        setModalOpen(true);
    };


    const handleCloseModal = () => {
        setModalOpen(false);
        setEditingCost(null);
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-semibold">Freight Costs ({costs.length})</h3>
                    <p className="text-sm text-gray-500 mt-1">
                        Total: <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(total, currencyCode)}
                        </span>
                    </p>
                </div>
                <Button size="sm" onClick={() => { setEditingCost(null); setModalOpen(true); }}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Cost
                </Button>
            </div>

            {costs.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-slate-700/40">
                            <tr>
                                <th className="table-th">Date</th>
                                <th className="table-th">Type</th>
                                <th className="table-th">Supplier</th>
                                <th className="table-th">Invoice #</th>
                                <th className="table-th text-right">Amount</th>
                                <th className="table-th">Status</th>
                                <th className="table-th text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                            {costs.map((c) => (
                                <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/20">
                                    <td className="table-td text-sm">
                                        {formatDisplayDate(c.cost_date)}
                                    </td>
                                    <td className="table-td">
                                        <p className="font-medium text-sm capitalize">
                                            {c.cost_type?.replace(/_/g, ' ')}
                                        </p>
                                        {c.description && (
                                            <p className="text-xs text-gray-500 line-clamp-1">{c.description}</p>
                                        )}
                                    </td>
                                    <td className="table-td text-sm">
                                        {c.supplier?.company_name || '—'}
                                    </td>
                                    <td className="table-td text-sm font-mono">
                                        {c.invoice_number || '—'}
                                    </td>
                                    <td className="table-td text-right">
                                        <p className="font-semibold text-sm">
                                            {c.currency?.code || currencyCode} {Number(c.amount).toFixed(2)}
                                        </p>
                                        {c.exchange_rate && Number(c.exchange_rate) !== 1 && (
                                            <p className="text-xs text-gray-500">
                                                Rate: {Number(c.exchange_rate).toFixed(4)}
                                            </p>
                                        )}
                                    </td>
                                    <td className="table-td">
                                        <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${COST_STATUS_COLORS[c.status] || COST_STATUS_COLORS.pending}`}>
                                            {c.status?.replace(/_/g, ' ')}
                                        </span>
                                    </td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            {c.status === 'pending' && (
                                                <button
                                                    onClick={() => handleApprove(c.id)}
                                                    className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded border border-emerald-200 dark:border-emerald-800"
                                                    title="Approve"
                                                >
                                                    <CheckCircle className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                            {/* ✅ Edit button */}
                                            <button
                                                onClick={() => handleEdit(c)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"
                                                title="Edit cost"
                                            >
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(c.id)}
                                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                                title="Delete"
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
                    <p className="text-sm">No costs recorded yet</p>
                    <p className="text-xs mt-1">Click "Add Cost" to record supplier expenses.</p>
                </div>
            )}

       
            <CostModal
                isOpen={modalOpen}
                onClose={handleCloseModal}
                shipment={shipment}
                suppliers={suppliers}
                currencies={currencies}
                cost={editingCost}
            />
        </div>
    );
}