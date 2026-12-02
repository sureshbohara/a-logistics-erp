import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, DollarSign } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import RevenueModal from '../Partials/RevenueModal';
import { formatDisplayDate } from '@/Utils/date';
const STATUS_STYLES = {
    pending:   'bg-amber-100 text-amber-700',
    approved:  'bg-emerald-100 text-emerald-700',
    posted:    'bg-blue-100 text-blue-700',
    cancelled: 'bg-red-100 text-red-700',
};

export default function RevenuesTab({ job, currencies = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const revenues = job.revenues ?? [];
    const total = revenues.reduce((sum, r) => sum + Number(r.base_amount || 0), 0);

    const handleDelete = (id) => {
        if (confirm('Delete this revenue?')) {
            router.delete(route('jobs.revenues.destroy', [job.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-semibold">Revenues ({revenues.length})</h3>
                    <p className="text-sm text-gray-500 mt-0.5">Total: {job.currency?.code} {total.toLocaleString()}</p>
                </div>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Revenue
                </Button>
            </div>

            {revenues.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-slate-700/40">
                            <tr>
                                <th className="table-th">Type</th>
                                <th className="table-th">Description</th>
                                <th className="table-th">Date</th>
                                <th className="table-th text-right">Amount</th>
                                <th className="table-th">Status</th>
                                <th className="table-th text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                            {revenues.map((r) => (
                                <tr key={r.id}>
                                    <td className="table-td font-medium text-sm">{r.revenue_type}</td>
                                    <td className="table-td text-sm">{r.description}</td>
                                    <td className="table-td text-sm">{formatDisplayDate(r.transaction_date)}</td>
                                    <td className="table-td text-right font-medium">{r.currency?.code} {Number(r.amount).toFixed(2)}</td>
                                    <td className="table-td">
                                        <span className={`text-xs px-2 py-0.5 rounded ${STATUS_STYLES[r.status]}`}>{r.status}</span>
                                    </td>
                                    <td className="table-td text-right">
                                        <button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No revenues yet</p>
                </div>
            )}

            <RevenueModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                job={job}
                currencies={currencies}
            />
        </div>
    );
}