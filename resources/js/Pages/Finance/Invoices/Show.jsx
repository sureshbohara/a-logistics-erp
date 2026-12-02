import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { FileText, Pencil, Trash2, Printer, User, Calendar } from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700', sent: 'bg-blue-100 text-blue-700',
    partial: 'bg-amber-100 text-amber-700', paid: 'bg-emerald-100 text-emerald-700',
    overdue: 'bg-red-100 text-red-700', cancelled: 'bg-gray-200 text-gray-600', written_off: 'bg-purple-100 text-purple-700',
};

export default function InvoiceShow({ invoice }) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this invoice?')) {
            router.delete(route('finance.invoices.destroy', invoice.id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout title={`Invoice ${invoice.invoice_number}`}>
            <Head title={`Invoice ${invoice.invoice_number}`} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle={`Invoice ${invoice.invoice_number}`} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Invoices', href: route('finance.invoices.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Button variant="secondary" size="md" onClick={() => window.print()}><Printer className="w-4 h-4 mr-1.5" /> Print</Button>
                        <Link href={route('finance.invoices.edit', invoice.id)}><Button variant="primary" size="md"><Pencil className="w-4 h-4 mr-1.5" /> Edit</Button></Link>
                        <Button variant="danger" size="md" onClick={handleDelete}><Trash2 className="w-4 h-4 mr-1.5" /> Delete</Button>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                        <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white flex-shrink-0">
                                <FileText className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{invoice.invoice_number}</h1>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[invoice.status]}`}>
                                        {invoice.status.replace('_', ' ')}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                    <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-gray-400" /> {invoice.customer?.company_name || invoice.customer?.contact_person}</span>
                                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-400" /> Date: {formatDisplayDate(invoice.invoice_date)}</span>
                                    {invoice.due_date && <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-400" /> Due: {formatDisplayDate(invoice.due_date)}</span>}
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Amount</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white">{invoice.currency?.code} {formatNumber(invoice.total_amount, 2)}</p>
                            <p className="text-sm text-gray-500 mt-1">Balance: <span className="font-semibold text-amber-600">{invoice.currency?.code} {formatNumber(invoice.balance_amount, 2)}</span></p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Invoice Items</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-slate-700/40">
                                        <tr>
                                            <th className="table-th text-left">Description</th>
                                            <th className="table-th text-right">Qty</th>
                                            <th className="table-th text-right">Unit Price</th>
                                            <th className="table-th text-right">Discount</th>
                                            <th className="table-th text-right">Tax</th>
                                            <th className="table-th text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {invoice.items?.map((item, i) => (
                                            <tr key={item.id || i}>
                                                <td className="table-td">
                                                    <div className="font-medium">{item.item_name}</div>
                                                    {item.description && <div className="text-xs text-gray-500">{item.description}</div>}
                                                </td>
                                                <td className="table-td text-right">{formatNumber(item.quantity, 2)}</td>
                                                <td className="table-td text-right">{formatNumber(item.unit_price, 2)}</td>
                                                <td className="table-td text-right">{formatNumber(item.discount, 2)}</td>
                                                <td className="table-td text-right">{item.tax_rate}%</td>
                                                <td className="table-td text-right font-semibold">{formatNumber(item.total, 2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="bg-gray-50 dark:bg-slate-700/40 font-semibold">
                                        <tr><td colSpan="5" className="table-td text-right">Subtotal:</td><td className="table-td text-right">{formatNumber(invoice.subtotal, 2)}</td></tr>
                                        {invoice.discount_amount > 0 && <tr><td colSpan="5" className="table-td text-right">Discount:</td><td className="table-td text-right text-red-600">- {formatNumber(invoice.discount_amount, 2)}</td></tr>}
                                        <tr><td colSpan="5" className="table-td text-right">Tax:</td><td className="table-td text-right">{formatNumber(invoice.tax_amount, 2)}</td></tr>
                                        <tr className="border-t-2 border-gray-300 dark:border-slate-600">
                                            <td colSpan="5" className="table-td text-right text-lg">Grand Total:</td>
                                            <td className="table-td text-right text-lg text-blue-600 dark:text-blue-400">{formatNumber(invoice.total_amount, 2)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>

                        {(invoice.notes || invoice.terms) && (
                            <div className="card p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {invoice.notes && <div><h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">Notes</h4><p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">{invoice.notes}</p></div>}
                                    {invoice.terms && <div><h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">Terms & Conditions</h4><p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">{invoice.terms}</p></div>}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="space-y-6">
                        <div className="card p-6">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">Invoice Details</h3>
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between"><dt className="text-gray-500">Branch</dt><dd className="font-medium">{invoice.branch?.branch_name || '—'}</dd></div>
                                <div className="flex justify-between"><dt className="text-gray-500">Currency</dt><dd className="font-medium">{invoice.currency?.code} (Rate: {invoice.exchange_rate})</dd></div>
                                {invoice.job && <div className="flex justify-between"><dt className="text-gray-500">Linked Job</dt><dd className="font-medium text-blue-600">{invoice.job.job_number}</dd></div>}
                                {invoice.payment_term && <div className="flex justify-between"><dt className="text-gray-500">Payment Terms</dt><dd className="font-medium">{invoice.payment_term.term_name}</dd></div>}
                                <div className="flex justify-between"><dt className="text-gray-500">Created By</dt><dd className="font-medium">{invoice.created_by?.name || 'System'}</dd></div>
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}