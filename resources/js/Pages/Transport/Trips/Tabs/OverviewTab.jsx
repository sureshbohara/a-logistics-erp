import React from 'react';
import { Calendar, Truck } from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/utils/date';

export default function OverviewTab({ trip }) {
    const details = [
        { label: 'Branch', value: trip.branch?.branch_name },
        { label: 'Linked Job', value: trip.job?.job_number },
        { label: 'Linked Shipment', value: trip.shipment?.shipment_number },
        { label: 'Driver', value: trip.driver?.driver_name },
        { label: 'Helper', value: trip.helper ? `${trip.helper.first_name} ${trip.helper.last_name}` : 'None' },
        { label: 'Trip Type', value: trip.trip_type?.replace('_', ' ') },
        { label: 'Cargo Weight', value: trip.cargo_weight ? `${formatNumber(trip.cargo_weight, 2)} kg` : null },
        { label: 'Packages', value: trip.cargo_packages ? `${trip.cargo_packages} pcs` : null },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Truck className="w-4 h-4" /> Trip Details
                </h3>
                <dl className="space-y-3">
                    {details.map((d, i) => d.value && (
                        <div key={i} className="flex justify-between text-sm border-b border-gray-100 dark:border-slate-700 pb-2">
                            <dt className="text-gray-500 dark:text-gray-400">{d.label}</dt>
                            <dd className="text-gray-900 dark:text-white font-medium text-right">{d.value}</dd>
                        </div>
                    ))}
                </dl>
            </div>

            <div className="space-y-4">
                <div>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Calendar className="w-4 h-4" /> Timeline & Odometer
                    </h3>
                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Start Date:</span>
                            <span className="font-medium">{trip.start_date ? formatDisplayDate(trip.start_date) : '—'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Expected End:</span>
                            <span className="font-medium">{trip.expected_end_date ? formatDisplayDate(trip.expected_end_date) : '—'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Actual End:</span>
                            <span className="font-medium">{trip.actual_end_date ? formatDisplayDate(trip.actual_end_date) : '—'}</span>
                        </div>
                        <div className="border-t border-blue-200 dark:border-blue-800 my-2"></div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Start Odometer:</span>
                            <span className="font-medium">{trip.starting_odometer ? `${formatNumber(trip.starting_odometer, 1)} km` : '—'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">End Odometer:</span>
                            <span className="font-medium">{trip.ending_odometer ? `${formatNumber(trip.ending_odometer, 1)} km` : '—'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Total Distance:</span>
                            <span className="font-bold text-blue-600">{trip.distance_km ? `${formatNumber(trip.distance_km, 1)} km` : '—'}</span>
                        </div>
                    </div>
                </div>

                {trip.remarks && (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Remarks</h3>
                        <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                            <p className="text-sm whitespace-pre-line">{trip.remarks}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}