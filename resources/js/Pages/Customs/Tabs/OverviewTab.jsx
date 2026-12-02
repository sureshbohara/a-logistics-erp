import React from 'react';
import { Building2, Calendar } from 'lucide-react';
import { formatDisplayDate } from '@/Utils/date';

export default function OverviewTab({ customsCase }) {
    const fields = [
        { label: 'Customer', value: customsCase.customer?.company_name || customsCase.customer?.contact_person },
        { label: 'Job', value: customsCase.job?.job_number },
        { label: 'Shipment', value: customsCase.shipment?.shipment_number },
        { label: 'Declaration Type', value: customsCase.declaration_type },
        { label: 'Declaration Number', value: customsCase.declaration_number },
        { label: 'Customs Office', value: customsCase.customs_office },
        { label: 'Country', value: customsCase.country?.country_name },
        { label: 'Assigned Employee', value: customsCase.assigned_employee ? `${customsCase.assigned_employee.first_name} ${customsCase.assigned_employee.last_name}` : null },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4" /> Case Details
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
                        <Calendar className="w-4 h-4" /> Timeline
                    </h3>
                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Arrival:</span>
                            <span className="font-medium">{customsCase.arrival_date ? formatDisplayDate(customsCase.arrival_date) : '—'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Declaration:</span>
                            <span className="font-medium">{customsCase.declaration_date ? formatDisplayDate(customsCase.declaration_date) : '—'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Clearance:</span>
                            <span className="font-medium">{customsCase.clearance_date ? formatDisplayDate(customsCase.clearance_date) : '—'}</span>
                        </div>
                    </div>
                </div>

                {customsCase.remarks && (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Remarks</h3>
                        <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                            <p className="text-sm whitespace-pre-line">{customsCase.remarks}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}