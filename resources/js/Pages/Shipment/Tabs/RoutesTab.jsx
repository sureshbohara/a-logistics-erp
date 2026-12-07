import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, Route as RouteIcon, Pencil } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import RouteModal from '../Partials/RouteModal';
import { formatDisplayDate } from '@/Utils/date';

export default function RoutesTab({ shipment, suppliers = [], locations = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingRoute, setEditingRoute] = useState(null);

    const routes = shipment.routes ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this route?')) {
            router.delete(route('shipment.routes.destroy', [shipment.id, id]), { preserveScroll: true });
        }
    };

    const handleEdit = (route) => {
        setEditingRoute(route);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setEditingRoute(null);
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Routes ({routes.length})</h3>
                <Button size="sm" onClick={() => { setEditingRoute(null); setModalOpen(true); }}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Route
                </Button>
            </div>

            {routes.length > 0 ? (
                <div className="space-y-3">
                    {routes.map((r) => (
                        <div key={r.id} className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                            <div className="flex justify-between items-start">
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 font-bold text-sm">
                                        {r.sequence}
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm">
                                            {r.origin_location?.location_code || r.origin || '—'}
                                            {' → '}
                                            {r.destination_location?.location_code || r.destination || '—'}
                                        </p>
                                        {(r.origin_location?.location_name || r.destination_location?.location_name) && (
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                {r.origin_location?.location_name || '—'} → {r.destination_location?.location_name || '—'}
                                            </p>
                                        )}
                                        <p className="text-xs text-gray-500 capitalize mt-1">
                                            Mode: {r.transport_mode?.replace(/_/g, ' ')}
                                        </p>
                                        {r.carrier && (
                                            <p className="text-xs text-gray-500">
                                                Carrier: <span className="font-medium">{r.carrier.company_name}</span>
                                                {r.carrier_reference && <span className="text-gray-400"> ({r.carrier_reference})</span>}
                                            </p>
                                        )}
                                        <div className="flex gap-4 mt-1">
                                            {r.departure_date && (
                                                <p className="text-xs text-gray-500">
                                                    <span className="font-semibold">Dep:</span> {formatDisplayDate(r.departure_date)}
                                                </p>
                                            )}
                                            {r.arrival_date && (
                                                <p className="text-xs text-gray-500">
                                                    <span className="font-semibold">Arr:</span> {formatDisplayDate(r.arrival_date)}
                                                </p>
                                            )}
                                        </div>
                                        {r.remarks && (
                                            <p className="text-xs text-gray-400 italic mt-1">"{r.remarks}"</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => handleEdit(r)}
                                        className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800"
                                        title="Edit route"
                                    >
                                        <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(r.id)}
                                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                        title="Delete route"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <RouteIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No routes added yet</p>
                    <p className="text-xs mt-1">Click "Add Route" to create the first route.</p>
                </div>
            )}

            <RouteModal
                isOpen={modalOpen}
                onClose={handleCloseModal}
                shipment={shipment}
                suppliers={suppliers}
                locations={locations}
                route={editingRoute}
            />
        </div>
    );
}