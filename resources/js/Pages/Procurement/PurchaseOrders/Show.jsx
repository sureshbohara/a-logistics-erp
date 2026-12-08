import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { FileText, Pencil, Trash2, CheckCircle, Send, User, Calendar, DollarSign, Truck, Eye, Download  } from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    pending_approval: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    approved: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    sent: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    partial_received: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    received: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};


const getUserName = (user) => {
    if (!user || typeof user !== 'object') return 'N/A';
    if (user.name) return user.name;
    if (user.first_name) return `${user.first_name} ${user.last_name || ''}`.trim();
    if (user.email) return user.email;
    return 'N/A';
};

export default function PurchaseOrderShow({ purchaseOrder }) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this PO?')) {
            router.delete(route('procurement.purchase-orders.destroy', purchaseOrder.id), { preserveScroll: true });
        }
    };

    const handleApprove = () => {
        if (confirm('Approve this Purchase Order?')) {
            router.post(route('procurement.purchase-orders.approve', purchaseOrder.id), {}, { preserveScroll: true });
        }
    };

    const handleSend = () => {
        if (confirm('Mark this PO as sent to supplier?')) {
            router.post(route('procurement.purchase-orders.send', purchaseOrder.id), {}, { preserveScroll: true });
        }
    };


    const createdBy = purchaseOrder.created_by || purchaseOrder.createdBy;
    const approvedBy = purchaseOrder.approved_by || purchaseOrder.approvedBy;

    return (
        <AppLayout title={`PO: ${purchaseOrder.po_number}`}>
            <Head title={`PO: ${purchaseOrder.po_number}`} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Procurement" subTitle={purchaseOrder.po_number} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Purchase Orders', href: route('procurement.purchase-orders.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Link href={route('procurement.purchase-orders.index')}><Button variant="secondary" size="md">Back</Button></Link>
                        {(purchaseOrder.status === 'draft' || purchaseOrder.status === 'pending_approval') && (
                            <>
                                <Link href={route('procurement.purchase-orders.edit', purchaseOrder.id)}>
                                    <Button variant="primary" size="md"><Pencil className="w-4 h-4 mr-1.5" /> Edit</Button>
                                </Link>
                                <Button variant="success" size="md" onClick={handleApprove}><CheckCircle className="w-4 h-4 mr-1.5" /> Approve</Button>
                            </>
                        )}
                        {purchaseOrder.status === 'approved' && (
                            <Button variant="primary" size="md" onClick={handleSend}><Send className="w-4 h-4 mr-1.5" /> Send to Supplier</Button>
                        )}


                        <a href={route('procurement.purchase-orders.preview-pdf', purchaseOrder.id)} target="_blank" rel="noopener noreferrer">
                                <Button variant="outline" size="md"><Eye className="w-4 h-4 mr-1.5" /> Preview PDF</Button>
                            </a>
                            <a href={route('procurement.purchase-orders.download-pdf', purchaseOrder.id)}>
                                <Button variant="primary" size="md"><Download className="w-4 h-4 mr-1.5" /> Download PDF</Button>
                            </a>

                        <Button variant="danger" size="md" onClick={handleDelete}><Trash2 className="w-4 h-4 mr-1.5" /> Delete</Button>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white flex-shrink-0">
                                <FileText className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{purchaseOrder.po_number}</h1>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[purchaseOrder.status]}`}>
                                        {purchaseOrder.status.replace('_', ' ')}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                    <span className="flex items-center gap-1.5">
                                        <User className="w-4 h-4 text-gray-400" /> 
                                        Supplier: <span className="font-medium text-gray-900 dark:text-white">{purchaseOrder.supplier?.company_name || 'N/A'}</span>
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Calendar className="w-4 h-4 text-gray-400" /> 
                                        Date: <span className="font-medium text-gray-900 dark:text-white">{formatDisplayDate(purchaseOrder.order_date)}</span>
                                    </span>
                                    {purchaseOrder.request && (
                                        <span className="flex items-center gap-1.5">
                                            <FileText className="w-4 h-4 text-gray-400" /> 
                                            Linked PR: <span className="font-medium text-blue-600 dark:text-blue-400">{purchaseOrder.request.request_number}</span>
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Amount</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white">
                                {purchaseOrder.currency?.code} {formatNumber(purchaseOrder.total_amount, 2)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Truck className="w-5 h-5 text-indigo-600" /> Delivery & Terms</h3>
                            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div><dt className="text-gray-500 dark:text-gray-400 mb-1">Expected Delivery</dt><dd className="font-medium">{purchaseOrder.expected_delivery_date ? formatDisplayDate(purchaseOrder.expected_delivery_date) : '—'}</dd></div>
                                <div><dt className="text-gray-500 dark:text-gray-400 mb-1">Delivery Address</dt><dd className="font-medium">{purchaseOrder.delivery_address || '—'}</dd></div>
                                <div><dt className="text-gray-500 dark:text-gray-400 mb-1">Payment Terms</dt><dd className="font-medium">{purchaseOrder.payment_terms || '—'}</dd></div>
                                <div><dt className="text-gray-500 dark:text-gray-400 mb-1">Delivery Terms</dt><dd className="font-medium">{purchaseOrder.delivery_terms || '—'}</dd></div>
                            </dl>
                        </div>

                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><DollarSign className="w-5 h-5 text-indigo-600" /> Order Items ({purchaseOrder.items?.length || 0})</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-slate-700/40">
                                        <tr>
                                            <th className="table-th text-left">Item</th>
                                            <th className="table-th text-right">Qty</th>
                                            <th className="table-th text-right">Unit</th>
                                            <th className="table-th text-right">Price</th>
                                            <th className="table-th text-right">Tax</th>
                                            <th className="table-th text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {purchaseOrder.items?.map((item, index) => (
                                            <tr key={item.id || index}>
                                                <td className="table-td">
                                                    <div className="font-medium">{item.item_name}</div>
                                                    {item.description && <div className="text-xs text-gray-500">{item.description}</div>}
                                                </td>
                                                <td className="table-td text-right">{formatNumber(item.quantity, 2)}</td>
                                                <td className="table-td text-right">{item.unit}</td>
                                                <td className="table-td text-right">{formatNumber(item.unit_price, 2)}</td>
                                                <td className="table-td text-right">{item.tax_rate}%</td>
                                                <td className="table-td text-right font-semibold">{formatNumber(item.total_amount, 2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="bg-gray-50 dark:bg-slate-700/40 font-semibold">
                                        <tr><td colSpan="5" className="table-td text-right">Subtotal:</td><td className="table-td text-right">{formatNumber(purchaseOrder.subtotal, 2)}</td></tr>
                                        <tr><td colSpan="5" className="table-td text-right">Tax:</td><td className="table-td text-right">{formatNumber(purchaseOrder.tax_amount, 2)}</td></tr>
                                        {purchaseOrder.discount_amount > 0 && <tr><td colSpan="5" className="table-td text-right">Discount:</td><td className="table-td text-right text-red-600">- {formatNumber(purchaseOrder.discount_amount, 2)}</td></tr>}
                                        {purchaseOrder.shipping_amount > 0 && <tr><td colSpan="5" className="table-td text-right">Shipping:</td><td className="table-td text-right">+ {formatNumber(purchaseOrder.shipping_amount, 2)}</td></tr>}
                                        <tr className="border-t-2 border-gray-300 dark:border-slate-600">
                                            <td colSpan="5" className="table-td text-right text-lg">Grand Total:</td>
                                            <td className="table-td text-right text-lg text-indigo-600 dark:text-indigo-400">{purchaseOrder.currency?.code} {formatNumber(purchaseOrder.total_amount, 2)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Audit Trail</h3>
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <dt className="text-gray-500 dark:text-gray-400">Created By</dt>
                                    <dd className="font-medium">{getUserName(createdBy)}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-500 dark:text-gray-400">Created At</dt>
                                    <dd className="font-medium">{formatDisplayDate(purchaseOrder.created_at)}</dd>
                                </div>
                                {approvedBy && getUserName(approvedBy) !== 'N/A' && (
                                    <>
                                        <div className="flex justify-between pt-3 border-t border-gray-200 dark:border-slate-700">
                                            <dt className="text-gray-500 dark:text-gray-400">Approved By</dt>
                                            <dd className="font-medium text-emerald-600">{getUserName(approvedBy)}</dd>
                                        </div>
                                        <div className="flex justify-between">
                                            <dt className="text-gray-500 dark:text-gray-400">Approved At</dt>
                                            <dd className="font-medium text-emerald-600">{formatDisplayDate(purchaseOrder.approved_at)}</dd>
                                        </div>
                                    </>
                                )}
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}