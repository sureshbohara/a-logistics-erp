import React from 'react';
import { Building2, MapPin, Banknote } from 'lucide-react';

export default function OverviewTab({ supplier }) {

    const paymentTerm = supplier.paymentTerm ?? supplier.payment_term;

    const fields = [
        { label: 'Supplier Type',   value: supplier.supplier_type?.replace(/_/g, ' ') },
        { label: 'Contact Person',  value: supplier.contact_person },
        { label: 'Email',           value: supplier.email },
        { label: 'Phone',           value: supplier.phone },
        { label: 'Alternate Phone', value: supplier.alternate_phone },
        { label: 'PAN Number',      value: supplier.pan_number },
        { label: 'VAT Number',      value: supplier.vat_number },
        { label: 'Currency',        value: supplier.currency?.code },
        { label: 'Payment Terms',   value: paymentTerm?.term_name }, 
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4" /> Supplier Info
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
                {supplier.address && (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <MapPin className="w-4 h-4" /> Address
                        </h3>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-slate-700/40 border border-gray-200 dark:border-slate-700">
                            <p className="text-sm text-gray-900 dark:text-white whitespace-pre-line">{supplier.address}</p>
                        </div>
                    </div>
                )}

                {(supplier.bank_name || supplier.bank_account_name) && (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <Banknote className="w-4 h-4" /> Bank Details
                        </h3>
                        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 space-y-1">
                            {supplier.bank_name && <p className="text-sm"><span className="text-gray-500">Bank:</span> <span className="font-medium">{supplier.bank_name}</span></p>}
                            {supplier.bank_account_name && <p className="text-sm"><span className="text-gray-500">A/C Name:</span> <span className="font-medium">{supplier.bank_account_name}</span></p>}
                            <p className="text-sm text-gray-500 italic">Account number: ••••••••</p>
                        </div>
                    </div>
                )}

                {supplier.notes && (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Notes</h3>
                        <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">{supplier.notes}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}