import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, Calendar } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import BookingModal from '../Partials/BookingModal';
import { formatDisplayDate } from '@/Utils/date';

const STATUS_STYLES = {
    pending:   'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    confirmed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    completed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
};

export default function BookingsTab({ shipment, suppliers = [], locations = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const bookings = shipment.bookings ?? [];

    const handleDelete = (id) => {
        if (confirm('Delete this booking?')) {
            router.delete(route('shipment.bookings.destroy', [shipment.id, id]), { preserveScroll: true });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Bookings ({bookings.length})</h3>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add Booking
                </Button>
            </div>

            {bookings.length > 0 ? (
                <div className="space-y-3">
                    {bookings.map((b) => (
                        <div key={b.id} className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                            <div className="flex justify-between items-start">
                                <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                        <Calendar className="w-4 h-4 text-blue-600" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="font-medium text-sm font-mono">{b.booking_number}</p>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold capitalize ${STATUS_STYLES[b.booking_status]}`}>
                                                {b.booking_status}
                                            </span>
                                        </div>
                                        {b.carrier && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                Carrier: <span className="font-medium">{b.carrier.company_name}</span>
                                            </p>
                                        )}

                                        {b.booking_date && <p className="text-xs text-gray-500">Booked: {formatDisplayDate(b.booking_date)}</p>}
                                        {b.departure_date && <p className="text-xs text-gray-500">Departure: {formatDisplayDate(b.departure_date)}</p>}
                                        {b.arrival_date && <p className="text-xs text-gray-500">Arrival: {formatDisplayDate(b.arrival_date)}</p>}

                                        {b.origin_port && b.destination_port && (
                                            <p className="text-xs text-gray-500 mt-1 font-medium">
                                                {b.origin_port} → {b.destination_port}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(b.id)}
                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <Calendar className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No bookings yet</p>
                </div>
            )}

      
            <BookingModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                shipment={shipment}
                suppliers={suppliers}
                locations={locations}
            />
        </div>
    );
}