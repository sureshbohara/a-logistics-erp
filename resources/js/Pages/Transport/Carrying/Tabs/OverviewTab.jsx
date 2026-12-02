import React from 'react';
import { Package, Calendar, Users, Truck } from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/utils/date';

export default function OverviewTab({ carryingOperation }) {
    const details = [
        { label: 'Branch', value: carryingOperation.branch?.branch_name },
        { label: 'Linked Job', value: carryingOperation.job?.job_number },
        { label: 'Linked Shipment', value: carryingOperation.shipment?.shipment_number },
        { label: 'Assigned Team', value: carryingOperation.team?.department_name },
        { label: 'Assigned Vehicle', value: carryingOperation.vehicle?.vehicle_number },
        { label: 'Package Count', value: carryingOperation.package_count ? `${carryingOperation.package_count} pcs` : null },
        { label: 'Total Weight', value: carryingOperation.total_weight ? `${formatNumber(carryingOperation.total_weight, 2)} kg` : null },
        { label: 'Total Volume', value: carryingOperation.total_volume_cbm ? `${formatNumber(carryingOperation.total_volume_cbm, 3)} CBM` : null },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Package className="w-4 h-4" /> Operation Details
                </h3>
                <dl className="space-y-3">
                    {details.map((d, i) => d.value && (
                        <div key={i} className="flex justify-between text-sm border-b border-gray-100 dark:border-slate-700 pb-2">
                            <dt className="text-gray-500 dark:text-gray-400">{d.label}</dt>
                            <dd className="text-gray-900 dark:text-white font-medium text-right">{d.value}</dd>
                        </div>
                    ))}
                </dl>
                <div className="mt-4">
                    <h4 className="text-sm font-semibold text-gray-500 mb-2">Cargo Description</h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-slate-800 p-3 rounded-lg">
                        {carryingOperation.cargo_description || 'No description provided.'}
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                <div>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Calendar className="w-4 h-4" /> Timeline
                    </h3>
                    <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Start Date:</span>
                            <span className="font-medium">{carryingOperation.start_date ? formatDisplayDate(carryingOperation.start_date) : '—'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Completion Date:</span>
                            <span className="font-medium">{carryingOperation.completion_date ? formatDisplayDate(carryingOperation.completion_date) : '—'}</span>
                        </div>
                    </div>
                </div>

                {carryingOperation.remarks && (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Remarks</h3>
                        <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                            <p className="text-sm whitespace-pre-line">{carryingOperation.remarks}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}