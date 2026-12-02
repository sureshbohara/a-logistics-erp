import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { FileText, Pencil, Trash2, Printer, User, Calendar, ShoppingCart } from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700', received: 'bg-blue-100 text-blue-700',
    partial: 'bg-amber-100 text-amber-700', paid: 'bg-emerald-100 text-emerald-700',
    overdue: 'bg-red-100 text-red-700', cancelled: 'bg-gray-200 text-gray-600',
};

export default function BillShow({ bill }) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this bill?')) {
            router.delete(route('finance.bills.destroy', bill.id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout title={`Bill ${bill.bill_number}`}>
            <Head title={`Bill ${bill.bill_number}`} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle={`Bill ${bill.bill_number}`} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Bills', href: route('finance.bills.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Button variant="secondary" size="md" onClick={() => window.print()}><Printer className="w-4 h-4 mr-1.5" /> Print</Button>
                        <Link href={route('finance.bills.edit', bill.id)}><Button variant="primary" size="md"><Pencil className="w-4 h-4 mr-1.5" /> Edit</Button></Link>
                        <Button variant="danger" size="md" onClick={handleDelete}><Trash2 className="w-4 h-4 mr-1.5" /> Delete</Button>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                        <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white flex-shrink-0">
                                <FileText className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{bill.bill_number}</h1>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[bill.status]}`}>
                                        {bill.status.replace('_', ' ')}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                    <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-gray-400" /> {bill.supplier?.company_name}</span>
                                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-400" /> Date: {formatDisplayDate(bill.bill_date)}</span>
                                    {bill.due_date && <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-400" /> Due: {formatDisplayDate(bill.due_date)}</span>}
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Amount</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white">{bill.currency?.code} {formatNumber(bill.total_amount, 2)}</p>
                            <p className="text-sm text-gray-500 mt-1">Balance: <span className="font-semibold text-amber-600">{bill.currency?.code} {formatNumber(bill.balance_amount, 2)}</span></p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Bill Items</h3>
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
                                        {bill.items?.map((item, i) => (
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
                                        <tr><td colSpan="5" className="table-td text-right">Subtotal:</td><td className="table-td text-right">{formatNumber(bill.subtotal, 2)}</td></tr>
                                        {bill.discount_amount > 0 && <tr><td colSpan="5" className="table-td text-right">Discount:</td><td className="table-td text-right text-red-600">- {formatNumber(bill.discount_amount, 2)}</td></tr>}
                                        <tr><td colSpan="5" className="table-td text-right">Tax:</td><td className="table-td text-right">{formatNumber(bill.tax_amount, 2)}</td></tr>
                                        <tr className="border-t-2 border-gray-300 dark:border-slate-600">
                                            <td colSpan="5" className="table-td text-right text-lg">Grand Total:</td>
                                            <td className="table-td text-right text-lg text-emerald-600 dark:text-emerald-400">{formatNumber(bill.total_amount, 2)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="card p-6">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">Bill Details</h3>
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between"><dt className="text-gray-500">Supplier Bill #</dt><dd className="font-medium">{bill.supplier_bill_number || '—'}</dd></div>
                                <div className="flex justify-between"><dt className="text-gray-500">Branch</dt><dd className="font-medium">{bill.branch?.branch_name || '—'}</dd></div>
                                <div className="flex justify-between"><dt className="text-gray-500">Currency</dt><dd className="font-medium">{bill.currency?.code} (Rate: {bill.exchange_rate})</dd></div>
                                {bill.purchase_order && (
                                    <div className="flex justify-between items-center">
                                        <dt className="text-gray-500">Linked PO</dt>
                                        <dd className="font-medium text-blue-600 flex items-center gap-1">
                                            <ShoppingCart className="w-3 h-3" /> {bill.purchase_order.po_number}
                                        </dd>
                                    </div>
                                )}
                                {bill.notes && <div className="pt-3 border-t border-gray-200 dark:border-slate-700"><dt className="text-gray-500 mb-1">Notes</dt><dd className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">{bill.notes}</dd></div>}
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}