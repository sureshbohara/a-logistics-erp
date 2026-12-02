import React from 'react';
import { Building2, MapPin } from 'lucide-react';

export default function OverviewTab({ job }) {
    const fields = [
        { label: 'Customer', value: job.customer?.company_name || job.customer?.contact_person },
        { label: 'Customer Code', value: job.customer?.customer_code },
        { label: 'Service Type', value: job.service_type },
        { label: 'Shipment Mode', value: job.shipment_mode },
        { label: 'Branch', value: job.branch?.branch_name },
        { label: 'Assigned To', value: job.assigned_employee ? `${job.assigned_employee.first_name} ${job.assigned_employee.last_name}` : null },
        { label: 'Sales Person', value: job.sales_person ? `${job.sales_person.first_name} ${job.sales_person.last_name}` : null },
        { label: 'Job Date', value: job.job_date },
        { label: 'Expected Completion', value: job.expected_completion_date },
        { label: 'Actual Completion', value: job.actual_completion_date },
        { label: 'Est. Revenue', value: job.estimated_revenue ? `${job.currency?.code} ${Number(job.estimated_revenue).toLocaleString()}` : null },
        { label: 'Est. Cost', value: job.estimated_cost ? `${job.currency?.code} ${Number(job.estimated_cost).toLocaleString()}` : null },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4" /> Job Details
                </h3>
                <dl className="space-y-3">
                    {fields.map((f, i) => f.value && (
                        <div key={i} className="flex justify-between text-sm border-b border-gray-100 dark:border-slate-700 pb-2">
                            <dt className="text-gray-500 dark:text-gray-400">{f.label}</dt>
                            <dd className="text-gray-900 dark:text-white font-medium text-right capitalize">{f.value}</dd>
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
                            <p className="text-sm font-medium">{job.origin_address || job.origin_country?.country_name || '—'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Destination</p>
                            <p className="text-sm font-medium">{job.destination_address || job.destination_country?.country_name || '—'}</p>
                        </div>
                    </div>
                </div>

                {job.description && (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Description</h3>
                        <p className="text-sm whitespace-pre-line">{job.description}</p>
                    </div>
                )}

                {job.remarks && (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Remarks</h3>
                        <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                            <p className="text-sm whitespace-pre-line">{job.remarks}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}