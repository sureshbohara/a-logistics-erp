
import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Pencil, Trash2, Wallet } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import CostModal from '../Partials/CostModal';

const STATUS_STYLES = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-emerald-100 text-emerald-700',
    posted: 'bg-blue-100 text-blue-700',
    cancelled: 'bg-red-100 text-red-700',
};

const CATEGORY_LABELS = {
    freight: 'Freight',
    customs_duty: 'Customs Duty',
    handling: 'Handling Charges',
    transportation: 'Transportation',
    warehousing: 'Warehousing',
    documentation: 'Documentation',
    insurance: 'Insurance',
    port_charges: 'Port Charges',
    clearance: 'Clearance Charges',
    other: 'Other',
};

export default function CostsTab({ job, currencies = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const costs = job.costs ?? [];

    const total = costs
        .filter(c => c.status !== 'cancelled')
        .reduce(
            (sum, c) => sum + Number(c.base_amount || 0),
            0
        );

    const handleDelete = (id) => {
        if (confirm('Delete this cost?')) {
            router.delete(
                route('jobs.costs.destroy', [job.id, id]),
                { preserveScroll: true }
            );
        }
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditing(null);
    };

    return (
        <div className="space-y-4">

            <div className="flex justify-between items-center">

                <div>
                    <h3 className="text-lg font-semibold">
                        Costs ({costs.length})
                    </h3>

                    <p className="text-sm text-gray-500 mt-0.5">
                        Total: {job.currency?.code} {total.toLocaleString(
                            'en-US',
                            { minimumFractionDigits: 2, maximumFractionDigits: 2 }
                        )}
                    </p>
                </div>

                <Button
                    size="sm"
                    onClick={() => {
                        setEditing(null);
                        setModalOpen(true);
                    }}
                >
                    <Plus className="w-4 h-4 mr-1.5" />
                    Add Cost
                </Button>

            </div>

            {costs.length > 0 ? (

                <div className="overflow-x-auto">

                    <table className="w-full">

                        <thead className="bg-gray-50 dark:bg-slate-700/40">
                            <tr>
                                <th className="table-th">Category</th>
                                <th className="table-th">Description</th>
                                <th className="table-th">Source</th>
                                <th className="table-th">Date</th>
                                <th className="table-th text-right">Amount</th>
                                <th className="table-th text-right">Base Amount</th>
                                <th className="table-th">Status</th>
                                <th className="table-th text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">

                            {costs.map((c) => (

                                <tr key={c.id}>

                                    <td className="table-td font-medium text-sm">
                                        {CATEGORY_LABELS[c.cost_category] ?? c.cost_category}
                                    </td>

                                    <td className="table-td text-sm">
                                        {c.description}
                                    </td>

                                    <td className="table-td text-xs text-gray-500">
                                        {c.source_module}
                                    </td>

                                    <td className="table-td text-sm whitespace-nowrap">
                                        {c.transaction_date
                                            ? String(c.transaction_date).split('T')[0]
                                            : '-'}
                                    </td>

                                    <td className="table-td text-right text-sm whitespace-nowrap">
                                        {c.currency?.code} {Number(c.amount || 0).toFixed(2)}
                                    </td>

                                    <td className="table-td text-right text-sm font-medium whitespace-nowrap">
                                        {job.currency?.code} {Number(c.base_amount || 0).toFixed(2)}
                                    </td>

                                    <td className="table-td">
                                        <span className={`text-xs px-2 py-0.5 rounded ${STATUS_STYLES[c.status] ?? ''}`}>
                                            {c.status}
                                        </span>
                                    </td>

                                    <td className="table-td text-right">

                                        <div className="flex justify-end gap-1">

                                            <button
                                                onClick={() => {
                                                    setEditing(c);
                                                    setModalOpen(true);
                                                }}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                                                title="Edit"
                                            >
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>

                                            <button
                                                onClick={() => handleDelete(c.id)}
                                                className="p-1.5 text-red-600 hover:bg-red-50 rounded"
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

                <div className="text-center py-12 text-gray-500">
                    <Wallet className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No costs recorded yet</p>
                </div>

            )}

            <CostModal
                isOpen={modalOpen}
                onClose={closeModal}
                job={job}
                cost={editing}
                currencies={currencies}
            />

        </div>
    );
}
