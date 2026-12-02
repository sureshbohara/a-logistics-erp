import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { FileSpreadsheet, Pencil, Trash2, CheckCircle, User, Calendar, DollarSign, Truck } from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    submitted: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    under_review: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    accepted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    expired: 'bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300',
};

export default function SupplierQuotationShow({ supplierQuotation: q }) {
    const handleDelete = () => {
        if (confirm('Delete this quotation?')) {
            router.delete(route('procurement.supplier-quotations.destroy', q.id), { preserveScroll: true });
        }
    };

    const handleAccept = () => {
        if (confirm('Accept this quotation?')) {
            router.post(route('procurement.supplier-quotations.accept', q.id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout title={`Quotation: ${q.quotation_number}`}>
            <Head title={`Quotation: ${q.quotation_number}`} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Procurement" subTitle={q.quotation_number} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Supplier Quotations', href: route('procurement.supplier-quotations.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Link href={route('procurement.supplier-quotations.index')}><Button variant="secondary" size="md">Back</Button></Link>
                        <Link href={route('procurement.supplier-quotations.edit', q.id)}>
                            <Button variant="primary" size="md"><Pencil className="w-4 h-4 mr-1.5" /> Edit</Button>
                        </Link>
                        {q.status !== 'accepted' && (
                            <Button variant="success" size="md" onClick={handleAccept}><CheckCircle className="w-4 h-4 mr-1.5" /> Accept</Button>
                        )}
                        <Button variant="danger" size="md" onClick={handleDelete}><Trash2 className="w-4 h-4 mr-1.5" /> Delete</Button>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-700 flex items-center justify-center text-white flex-shrink-0">
                                <FileSpreadsheet className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{q.quotation_number}</h1>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[q.status]}`}>
                                        {q.status?.replace('_', ' ')}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                    <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-gray-400" /> Supplier: <span className="font-medium text-gray-900 dark:text-white">{q.supplier?.company_name || '—'}</span></span>
                                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-400" /> Date: <span className="font-medium text-gray-900 dark:text-white">{formatDisplayDate(q.quotation_date)}</span></span>
                                    {q.request && <span className="flex items-center gap-1.5"><FileSpreadsheet className="w-4 h-4 text-gray-400" /> PR: <span className="font-medium text-blue-600">{q.request.request_number}</span></span>}
                                    {q.job && <span className="flex items-center gap-1.5">Job: <span className="font-medium text-blue-600">{q.job.job_number}</span></span>}
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Amount</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white">{q.currency?.code} {formatNumber(q.total_amount, 2)}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Truck className="w-5 h-5 text-cyan-600" /> Terms</h3>
                            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div><dt className="text-gray-500 mb-1">Valid Until</dt><dd className="font-medium">{q.valid_until ? formatDisplayDate(q.valid_until) : '—'}</dd></div>
                                <div><dt className="text-gray-500 mb-1">Delivery Days</dt><dd className="font-medium">{q.delivery_days ?? '—'}</dd></div>
                                <div><dt className="text-gray-500 mb-1">Delivery Terms</dt><dd className="font-medium">{q.delivery_terms || '—'}</dd></div>
                                <div><dt className="text-gray-500 mb-1">Payment Terms</dt><dd className="font-medium">{q.payment_terms || '—'}</dd></div>
                            </dl>
                        </div>

                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><DollarSign className="w-5 h-5 text-cyan-600" /> Quoted Items ({q.items?.length || 0})</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-slate-700/40">
                                        <tr>
                                            <th className="table-th text-left">Item</th>
                                            <th className="table-th text-right">Qty</th>
                                            <th className="table-th text-right">Unit</th>
                                            <th className="table-th text-right">Price</th>
                                            <th className="table-th text-right">Disc.</th>
                                            <th className="table-th text-right">Tax %</th>
                                            <th className="table-th text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {q.items?.map((item, i) => (
                                            <tr key={item.id || i}>
                                                <td className="table-td">
                                                    <div className="font-medium">{item.item_name}</div>
                                                    {item.description && <div className="text-xs text-gray-500">{item.description}</div>}
                                                </td>
                                                <td className="table-td text-right">{formatNumber(item.quantity, 2)}</td>
                                                <td className="table-td text-right">{item.unit}</td>
                                                <td className="table-td text-right">{formatNumber(item.unit_price, 2)}</td>
                                                <td className="table-td text-right">{formatNumber(item.discount, 2)}</td>
                                                <td className="table-td text-right">{formatNumber(item.tax_rate, 2)}%</td>
                                                <td className="table-td text-right font-semibold">{formatNumber(item.total_amount, 2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="bg-gray-50 dark:bg-slate-700/40 font-semibold">
                                        <tr><td colSpan="6" className="table-td text-right">Subtotal:</td><td className="table-td text-right">{formatNumber(q.subtotal, 2)}</td></tr>
                                        <tr><td colSpan="6" className="table-td text-right">Tax:</td><td className="table-td text-right">{formatNumber(q.tax_amount, 2)}</td></tr>
                                        {Number(q.discount_amount) > 0 && <tr><td colSpan="6" className="table-td text-right">Discount:</td><td className="table-td text-right text-red-600">- {formatNumber(q.discount_amount, 2)}</td></tr>}
                                        <tr className="border-t-2 border-gray-300 dark:border-slate-600">
                                            <td colSpan="6" className="table-td text-right text-lg">Grand Total:</td>
                                            <td className="table-td text-right text-lg text-cyan-600 dark:text-cyan-400">{q.currency?.code} {formatNumber(q.total_amount, 2)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Remarks</h3>
                            {q.remarks ? (
                                <p className="text-sm whitespace-pre-line bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-slate-700">{q.remarks}</p>
                            ) : <p className="text-sm text-gray-400 italic">No remarks provided.</p>}
                        </div>

                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Audit Trail</h3>
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between"><dt className="text-gray-500">Branch</dt><dd className="font-medium">{q.branch?.branch_name || '—'}</dd></div>
                                <div className="flex justify-between"><dt className="text-gray-500">Exchange Rate</dt><dd className="font-medium">{formatNumber(q.exchange_rate, 4)}</dd></div>
                                <div className="flex justify-between"><dt className="text-gray-500">Created At</dt><dd className="font-medium">{formatDisplayDate(q.created_at)}</dd></div>
                                <div className="flex justify-between"><dt className="text-gray-500">Last Updated</dt><dd className="font-medium">{formatDisplayDate(q.updated_at)}</dd></div>
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}