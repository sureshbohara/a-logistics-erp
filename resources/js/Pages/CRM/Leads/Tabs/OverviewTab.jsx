import React from 'react';
import { Building2, User, Globe, TrendingUp, FileText } from 'lucide-react';

export default function OverviewTab({ lead }) {
    const fields = [
        { label: 'Company', value: lead.company_name },
        { label: 'Email', value: lead.email },
        { label: 'Phone', value: lead.phone },
        { label: 'Source', value: lead.source?.replace(/_/g, ' ') },
        { label: 'Branch', value: lead.branch?.branch_name },
        { label: 'Assigned To', value: lead.assigned_to ? `${lead.assigned_to.first_name} ${lead.assigned_to.last_name}` : null },
        { label: 'Estimated Value', value: lead.estimated_value ? `${lead.currency?.code || ''} ${Number(lead.estimated_value).toLocaleString()}` : null },
        { label: 'Converted At', value: lead.converted_at ? new Date(lead.converted_at).toLocaleString() : null },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <User className="w-4 h-4" /> Lead Details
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

            <div className="space-y-3">
                {lead.notes && (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <FileText className="w-4 h-4" /> Notes
                        </h3>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-slate-700/40 border border-gray-200 dark:border-slate-700">
                            <p className="text-sm text-gray-900 dark:text-white whitespace-pre-line">{lead.notes}</p>
                        </div>
                    </div>
                )}

                {lead.converted_customer && (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Converted To</h3>
                        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                            <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                                {lead.converted_customer.company_name || lead.converted_customer.contact_person}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 font-mono">
                                {lead.converted_customer.customer_code}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}