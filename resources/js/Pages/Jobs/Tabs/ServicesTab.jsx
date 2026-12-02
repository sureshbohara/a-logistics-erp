import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Pencil, Trash2, Layers } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import ServiceModal from '../Partials/ServiceModal';

export default function ServicesTab({ job, departments = [], chargeCodes = [], currencies = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const services = job.services ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this service?')) {
            router.delete(route('jobs.services.destroy', [job.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Services ({services.length})</h3>
                <Button size="sm" onClick={() => { setEditing(null); setModalOpen(true); }}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Service
                </Button>
            </div>

            {services.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-slate-700/40">
                            <tr>
                                <th className="table-th">Service</th>
                                <th className="table-th">Department</th>
                                <th className="table-th text-right">Est. Cost</th>
                                <th className="table-th text-right">Actual Cost</th>
                                <th className="table-th text-right">Selling Price</th>
                                <th className="table-th">Status</th>
                                <th className="table-th text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                            {services.map((s) => (
                                <tr key={s.id}>
                                    <td className="table-td">
                                        <p className="font-medium text-sm">{s.service_name}</p>
                                        <p className="text-xs text-gray-500 font-mono">{s.service_code}</p>
                                    </td>
                                    <td className="table-td text-sm">{s.department?.department_name}</td>
                                    <td className="table-td text-right text-sm">{Number(s.estimated_cost || 0).toFixed(2)}</td>
                                    <td className="table-td text-right text-sm">{Number(s.actual_cost || 0).toFixed(2)}</td>
                                    <td className="table-td text-right text-sm font-semibold">{Number(s.selling_price || 0).toFixed(2)}</td>
                                    <td className="table-td">
                                        <span className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-slate-700">{s.status}</span>
                                    </td>
                                    <td className="table-td text-right">
                                        <div className="flex justify-end gap-1">
                                            <button onClick={() => { setEditing(s); setModalOpen(true); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded">
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                            <button onClick={() => handleDelete(s.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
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
                    <Layers className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No services added yet</p>
                </div>
            )}

            <ServiceModal
                isOpen={modalOpen}
                onClose={() => { setModalOpen(false); setEditing(null); }}
                job={job}
                service={editing}
                departments={departments}
                chargeCodes={chargeCodes}
                currencies={currencies}
            />
        </div>
    );
}