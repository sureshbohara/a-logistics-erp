import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { CreditCard, Pencil, Trash2, Printer, User, Calendar, FileText } from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700', confirmed: 'bg-blue-100 text-blue-700',
    reconciled: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-red-100 text-red-700',
};

export default function PaymentShow({ payment }) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this payment?')) {
            router.delete(route('finance.payments.destroy', payment.id), { preserveScroll: true });
        }
    };

    const partyName = payment.payment_direction === 'inbound' 
        ? payment.customer?.company_name 
        : payment.supplier?.company_name;

    return (
        <AppLayout title={`Payment ${payment.payment_number}`}>
            <Head title={`Payment ${payment.payment_number}`} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle={`Payment ${payment.payment_number}`} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Payments', href: route('finance.payments.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Button variant="secondary" size="md" onClick={() => window.print()}><Printer className="w-4 h-4 mr-1.5" /> Print</Button>
                        <Link href={route('finance.payments.edit', payment.id)}><Button variant="primary" size="md"><Pencil className="w-4 h-4 mr-1.5" /> Edit</Button></Link>
                        <Button variant="danger" size="md" onClick={handleDelete}><Trash2 className="w-4 h-4 mr-1.5" /> Delete</Button>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                        <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white flex-shrink-0">
                                <CreditCard className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{payment.payment_number}</h1>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[payment.status]}`}>
                                        {payment.status}
                                    </span>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${payment.payment_direction === 'inbound' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                                        {payment.payment_direction === 'inbound' ? 'Received' : 'Paid'}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                    <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-gray-400" /> {partyName}</span>
                                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-400" /> Date: {formatDisplayDate(payment.payment_date)}</span>
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Amount</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white">{payment.currency?.code} {formatNumber(payment.amount, 2)}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><FileText className="w-5 h-5 text-purple-600" /> Allocations</h3>
                            {payment.allocations?.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-50 dark:bg-slate-700/40">
                                            <tr>
                                                <th className="table-th text-left">Document Type</th>
                                                <th className="table-th text-left">Document #</th>
                                                <th className="table-th text-right">Amount Applied</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                            {payment.allocations.map((al, i) => (
                                                <tr key={al.id || i}>
                                                    <td className="table-td capitalize">{al.document_type}</td>
                                                    <td className="table-td font-mono text-sm">{al.document?.invoice_number || al.document?.bill_number || 'N/A'}</td>
                                                    <td className="table-td text-right font-semibold">{payment.currency?.code} {formatNumber(al.amount, 2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 text-center py-4">No allocations recorded for this payment.</p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="card p-6">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">Payment Details</h3>
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between"><dt className="text-gray-500">Payment Type</dt><dd className="font-medium capitalize">{payment.payment_type}</dd></div>
                                <div className="flex justify-between"><dt className="text-gray-500">Payment Method</dt><dd className="font-medium capitalize">{payment.payment_method || '—'}</dd></div>
                                <div className="flex justify-between"><dt className="text-gray-500">Reference #</dt><dd className="font-medium font-mono">{payment.reference_number || '—'}</dd></div>
                                {payment.bank_name && <div className="flex justify-between"><dt className="text-gray-500">Bank</dt><dd className="font-medium">{payment.bank_name}</dd></div>}
                                {payment.cheque_number && <div className="flex justify-between"><dt className="text-gray-500">Cheque #</dt><dd className="font-medium font-mono">{payment.cheque_number}</dd></div>}
                                <div className="pt-3 border-t border-gray-200 dark:border-slate-700">
                                    <div className="flex justify-between"><dt className="text-gray-500">Allocated</dt><dd className="font-medium text-emerald-600">{formatNumber(payment.allocated_amount || 0, 2)}</dd></div>
                                    <div className="flex justify-between mt-1"><dt className="text-gray-500">Unallocated</dt><dd className="font-medium text-amber-600">{formatNumber(payment.unallocated_amount || 0, 2)}</dd></div>
                                </div>
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}