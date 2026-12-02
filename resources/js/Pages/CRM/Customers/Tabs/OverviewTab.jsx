import React from 'react';
import { User, Mail, Phone, MapPin, Globe, CreditCard, Building2 } from 'lucide-react';

export default function OverviewTab({ customer }) {
    const fields = [
        { label: 'Customer Type', value: customer.customer_type, icon: User },
        { label: 'Contact Person', value: customer.contact_person, icon: User },
        { label: 'Email', value: customer.email, icon: Mail },
        { label: 'Phone', value: customer.phone, icon: Phone },
        { label: 'Alternate Phone', value: customer.alternate_phone, icon: Phone },
        { label: 'PAN Number', value: customer.pan_number },
        { label: 'VAT Number', value: customer.vat_number },
        { label: 'Credit Limit', value: customer.credit_limit ? `NPR ${customer.credit_limit}` : null },
        { label: 'Currency', value: customer.currency?.code },
        { label: 'Payment Terms', value: customer.payment_term?.term_name },
        { label: 'Sales Person', value: customer.assigned_sales_person ? `${customer.assigned_sales_person.first_name} ${customer.assigned_sales_person.last_name}` : null },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Details */}
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4" /> Details
                </h3>
                <dl className="space-y-3">
                    {fields.map((f, i) => f.value && (
                        <div key={i} className="flex justify-between text-sm border-b border-gray-100 dark:border-slate-700 pb-2">
                            <dt className="text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                                {f.icon && <f.icon className="w-3.5 h-3.5" />} {f.label}
                            </dt>
                            <dd className="text-gray-900 dark:text-white font-medium text-right">{f.value}</dd>
                        </div>
                    ))}
                </dl>
            </div>

            {/* Address */}
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> Address
                </h3>
                <div className="space-y-4">
                    {customer.billing_address && (
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-slate-700/40 border border-gray-200 dark:border-slate-700">
                            <p className="text-xs text-gray-500 mb-1 font-medium">BILLING ADDRESS</p>
                            <p className="text-sm text-gray-900 dark:text-white whitespace-pre-line">{customer.billing_address}</p>
                        </div>
                    )}
                    {customer.shipping_address && (
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-slate-700/40 border border-gray-200 dark:border-slate-700">
                            <p className="text-xs text-gray-500 mb-1 font-medium">SHIPPING ADDRESS</p>
                            <p className="text-sm text-gray-900 dark:text-white whitespace-pre-line">{customer.shipping_address}</p>
                        </div>
                    )}
                    {customer.notes && (
                        <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                            <p className="text-xs text-amber-600 dark:text-amber-400 mb-1 font-medium">NOTES</p>
                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">{customer.notes}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}