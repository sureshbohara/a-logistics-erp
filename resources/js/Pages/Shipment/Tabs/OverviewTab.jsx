import React from 'react';
import { User, MapPin, Calendar, Package, Globe, Building2 } from 'lucide-react';

export default function OverviewTab({ shipment }) {
    const fields = [
        { label: 'Job', value: shipment.job?.job_number },
        { label: 'Customer', value: shipment.customer?.company_name || shipment.customer?.contact_person },
        { label: 'Shipper', value: shipment.shipper_name },
        { label: 'Consignee', value: shipment.consignee_name },
        { label: 'Incoterm', value: shipment.incoterm },
        { label: 'Total Packages', value: shipment.total_packages },
        { label: 'Gross Weight', value: shipment.gross_weight ? `${shipment.gross_weight} kg` : null },
        { label: 'Net Weight', value: shipment.net_weight ? `${shipment.net_weight} kg` : null },
        { label: 'Chargeable Weight', value: shipment.chargeable_weight ? `${shipment.chargeable_weight} kg` : null },
        { label: 'Volume', value: shipment.volume_cbm ? `${shipment.volume_cbm} CBM` : null },
        { label: 'Declared Value', value: shipment.declared_value ? `${shipment.currency?.code} ${Number(shipment.declared_value).toLocaleString()}` : null },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4" /> Shipment Details
                </h3>
                <dl className="space-y-3">
                    {fields.map((f, i) => f.value && (
                        <div key={i} className="flex justify-between text-sm border-b border-gray-100 dark:border-slate-700 pb-2">
                            <dt className="text-gray-500 dark:text-gray-400">{f.label}</dt>
                            <dd className="text-gray-900 dark:text-white font-medium text-right">{f.value}</dd>
                        </div>
                    ))}
                </dl>
            </div>

            <div className="space-y-4">
                <div>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <MapPin className="w-4 h-4" /> Route
                    </h3>
                    <div className="p-3 rounded-lg bg-gray-50 dark:bg-slate-700/40 border border-gray-200 dark:border-slate-700 space-y-2">
                        <div>
                            <p className="text-xs text-gray-500">Origin</p>
                            <p className="text-sm font-medium">{shipment.origin_location_name || shipment.origin_location?.location_name || '—'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Destination</p>
                            <p className="text-sm font-medium">{shipment.destination_location_name || shipment.destination_location?.location_name || '—'}</p>
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Calendar className="w-4 h-4" /> Schedule
                    </h3>
                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-500">ETD:</span>
                            <span className="font-medium">{shipment.estimated_departure ? new Date(shipment.estimated_departure).toLocaleString() : '—'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">ETA:</span>
                            <span className="font-medium">{shipment.estimated_arrival ? new Date(shipment.estimated_arrival).toLocaleString() : '—'}</span>
                        </div>
                        {shipment.actual_departure && (
                            <div className="flex justify-between">
                                <span className="text-gray-500">ATD:</span>
                                <span className="font-medium">{new Date(shipment.actual_departure).toLocaleString()}</span>
                            </div>
                        )}
                        {shipment.actual_arrival && (
                            <div className="flex justify-between">
                                <span className="text-gray-500">ATA:</span>
                                <span className="font-medium">{new Date(shipment.actual_arrival).toLocaleString()}</span>
                            </div>
                        )}
                    </div>
                </div>

                {shipment.cargo_description && (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Cargo</h3>
                        <p className="text-sm whitespace-pre-line">{shipment.cargo_description}</p>
                    </div>
                )}

                {shipment.remarks && (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Remarks</h3>
                        <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                            <p className="text-sm whitespace-pre-line">{shipment.remarks}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}