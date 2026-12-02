import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, MapPin } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import StopModal from '../Partials/StopModal';
import { formatDisplayDate } from '@/utils/date';

const STOP_TYPE_COLORS = {
    pickup: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    delivery: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    fuel: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    rest: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    checkpoint: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    other: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
};

export default function StopsTab({ trip, locations = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const stops = trip.stops ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this stop?')) {
            router.delete(route('transport.trips.stops.destroy', [trip.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Trip Stops ({stops.length})</h3>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Stop
                </Button>
            </div>

            {stops.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-slate-700/40">
                            <tr>
                                <th className="table-th">#</th>
                                <th className="table-th">Type</th>
                                <th className="table-th">Location</th>
                                <th className="table-th">Planned Arrival</th>
                                <th className="table-th">Actual Arrival</th>
                                <th className="table-th">Status</th>
                                <th className="table-th text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                            {stops.map((stop) => (
                                <tr key={stop.id}>
                                    <td className="table-td text-sm font-mono">{stop.sequence}</td>
                                    <td className="table-td">
                                        <span className={`text-xs px-2 py-0.5 rounded font-medium capitalize ${STOP_TYPE_COLORS[stop.stop_type] || STOP_TYPE_COLORS.other}`}>
                                            {stop.stop_type}
                                        </span>
                                    </td>
                                    <td className="table-td text-sm font-medium">{stop.location_name}</td>
                                    <td className="table-td text-sm">{stop.planned_arrival ? formatDisplayDate(stop.planned_arrival) : '—'}</td>
                                    <td className="table-td text-sm">{stop.actual_arrival ? formatDisplayDate(stop.actual_arrival) : '—'}</td>
                                    <td className="table-td text-sm capitalize">{stop.status?.replace('_', ' ')}</td>
                                    <td className="table-td text-right">
                                        <button onClick={() => handleDelete(stop.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <MapPin className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No stops recorded yet</p>
                </div>
            )}

            <StopModal isOpen={modalOpen} onClose={() => setModalOpen(false)} trip={trip} locations={locations} />
        </div>
    );
}