import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, Activity, MapPin, Calendar, Navigation } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import TrackingModal from '../Partials/TrackingModal';
import { formatDisplayDate } from '@/utils/date';
import { TRACKING_STATUS_COLORS } from '@/constants/options';

export default function TrackingsTab({ shipment, locations = [], countries = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const trackings = shipment.trackings ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this tracking event?')) {
            router.delete(route('shipment.trackings.destroy', [shipment.id, id]), { preserveScroll: true });
        }
    };

    const getDotColor = (status) => {
        const colors = {
            pending: 'bg-gray-400',
            in_transit: 'bg-blue-500',
            at_hub: 'bg-cyan-500',
            customs: 'bg-amber-500',
            delivered: 'bg-emerald-500',
            exception: 'bg-red-500',
            cancelled: 'bg-gray-500',
        };
        return colors[status] || 'bg-gray-400';
    };

    const getEventIcon = (eventType) => {
        const icons = {
            'booking_confirmed': '📋', 'picked_up': '📦', 'arrived_origin': '🏭',
            'departed_origin': '🚀', 'in_transit': '🚚', 'arrived_transit': '🏢',
            'departed_transit': '🛫', 'arrived_destination': '🏁', 'customs_clearance': '🛃',
            'customs_hold': '⚠️', 'out_for_delivery': '📬', 'delivered': '✅',
            'exception': '❗', 'returned': '↩️',
        };
        return icons[eventType] || '📍';
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Tracking Events ({trackings.length})</h3>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Event
                </Button>
            </div>

            {trackings.length > 0 ? (
                <div className="relative space-y-4 pl-8">
                    <div className="absolute left-3 top-3 bottom-3 w-0.5 bg-gradient-to-b from-blue-500 via-emerald-500 to-gray-300 dark:from-blue-400 dark:via-emerald-400 dark:to-gray-600"></div>
                    {trackings.map((t, index) => (
                        <div key={t.id} className="relative">
                            <div className={`absolute -left-8 top-3 w-7 h-7 rounded-full flex items-center justify-center text-xs border-2 border-white dark:border-slate-900 shadow-sm ${getDotColor(t.status)}`}>
                                <span>{getEventIcon(t.event_type)}</span>
                            </div>
                            <div className={`p-4 rounded-lg border transition-all hover:shadow-md ${
                                t.status === 'delivered' ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800' : 
                                t.status === 'exception' ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800' : 
                                'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700'
                            }`}>
                                <div className="flex justify-between items-start gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="font-semibold text-sm text-gray-900 dark:text-white capitalize">
                                                {t.event_type?.replace(/_/g, ' ')}
                                            </p>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize ${TRACKING_STATUS_COLORS[t.status] || TRACKING_STATUS_COLORS.pending}`}>
                                                {t.status?.replace(/_/g, ' ')}
                                            </span>
                                            {index === 0 && (
                                                <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                                                    LATEST
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                            {t.event_date && (
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" /> {formatDisplayDate(t.event_date)}
                                                </span>
                                            )}
                                            {t.location && (
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="w-3 h-3" /> {t.location}
                                                    {t.country && <span className="text-gray-400">, {t.country}</span>}
                                                </span>
                                            )}
                                            {t.latitude && t.longitude && (
                                                <span className="flex items-center gap-1">
                                                    <Navigation className="w-3 h-3" />
                                                    <span className="font-mono text-[10px]">
                                                        {parseFloat(t.latitude).toFixed(4)}, {parseFloat(t.longitude).toFixed(4)}
                                                    </span>
                                                </span>
                                            )}
                                        </div>
                                        {t.description && <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">{t.description}</p>}
                                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-400">
                                            {t.tracking_number && <span>Tracking: <span className="font-mono font-semibold text-gray-600 dark:text-gray-300">{t.tracking_number}</span></span>}
                                            {t.source && <span>Source: <span className="capitalize">{t.source?.replace(/_/g, ' ')}</span></span>}
                                        </div>
                                    </div>
                                    <button onClick={() => handleDelete(t.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800 flex-shrink-0" title="Delete event">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Activity className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No tracking events yet</p>
                    <p className="text-xs mt-1">Click "Add Event" to start tracking this shipment.</p>
                </div>
            )}

            <TrackingModal 
                isOpen={modalOpen} 
                onClose={() => setModalOpen(false)} 
                shipment={shipment} 
                locations={locations} 
                countries={countries} 
            />
        </div>
    );
}