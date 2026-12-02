import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, Container, Boxes } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import ContainerModal from '../Partials/ContainerModal';
import { CONTAINER_STATUS_COLORS } from '@/constants/options';
import { formatNumber } from '@/Utils/date';

export default function ContainersTab({ shipment }) {
    const [modalOpen, setModalOpen] = useState(false);
    const containers = shipment.containers ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this container?')) {
            router.delete(route('shipment.containers.destroy', [shipment.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Containers ({containers.length})</h3>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Container
                </Button>
            </div>

            {containers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {containers.map((c) => (
                        <div key={c.id} className="p-4 rounded-lg border border-gray-200 dark:border-slate-700 hover:shadow-sm transition-shadow">
                            <div className="flex justify-between items-start gap-3">
                                <div className="flex items-start gap-3 min-w-0">
                                    <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex-shrink-0">
                                        <Container className="w-4 h-4 text-blue-600" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="font-medium text-sm font-mono text-gray-900 dark:text-white">
                                                {c.container_number}
                                            </p>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold capitalize ${CONTAINER_STATUS_COLORS[c.status] || CONTAINER_STATUS_COLORS.empty}`}>
                                                {c.status?.replace(/_/g, ' ')}
                                            </span>
                                        </div>

                                        <p className="text-xs text-gray-500 mt-1">
                                            {c.container_type}{c.size ? ` • ${c.size}` : ''}
                                        </p>

                                        {c.seal_number && (
                                            <p className="text-xs text-gray-500">
                                                Seal: <span className="font-mono">{c.seal_number}</span>
                                            </p>
                                        )}

                                        <div className="flex flex-wrap gap-3 mt-1 text-xs text-gray-500">
                                            {c.tare_weight && <span>Tare: {formatNumber(c.tare_weight, 0)} kg</span>}
                                            {c.gross_weight && <span>Gross: {formatNumber(c.gross_weight, 0)} kg</span>}
                                            {c.max_payload && <span>Max: {formatNumber(c.max_payload, 0)} kg</span>}
                                        </div>

                                        {c.packages?.length > 0 && (
                                            <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                                                <Boxes className="w-3 h-3" /> {c.packages.length} package(s)
                                            </p>
                                        )}

                                        {c.remarks && (
                                            <p className="text-xs text-gray-400 italic mt-1">"{c.remarks}"</p>
                                        )}
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleDelete(c.id)}
                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 flex-shrink-0"
                                    title="Delete container"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Container className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No containers added yet</p>
                    <p className="text-xs mt-1">Click "Add Container" to add FCL/LCL containers.</p>
                </div>
            )}

            <ContainerModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                shipment={shipment}
            />
        </div>
    );
}