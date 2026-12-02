import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { PackageCheck, Pencil, Trash2, CheckCircle, User, Calendar, Package, Truck } from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    confirmed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function GoodsReceiptShow({ goodsReceipt: gr }) {
    const handleDelete = () => {
        if (confirm('Delete this goods receipt?')) {
            router.delete(route('procurement.goods-receipts.destroy', gr.id), { preserveScroll: true });
        }
    };

    const handleConfirm = () => {
        if (confirm('Confirm this goods receipt?')) {
            router.post(route('procurement.goods-receipts.confirm', gr.id), {}, { preserveScroll: true });
        }
    };

 
    const receivedBy = gr.received_by || gr.receivedBy;
    const displayName = receivedBy 
        ? (receivedBy.name || `${receivedBy.first_name || ''} ${receivedBy.last_name || ''}`.trim() || receivedBy.email || 'Unknown User')
        : '—';

    return (
        <AppLayout title={`GR: ${gr.receipt_number}`}>
            <Head title={`GR: ${gr.receipt_number}`} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Procurement" subTitle={gr.receipt_number} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Goods Receipts', href: route('procurement.goods-receipts.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Link href={route('procurement.goods-receipts.index')}><Button variant="secondary" size="md">Back</Button></Link>
                        {gr.status === 'draft' && (
                            <>
                                <Link href={route('procurement.goods-receipts.edit', gr.id)}>
                                    <Button variant="primary" size="md"><Pencil className="w-4 h-4 mr-1.5" /> Edit</Button>
                                </Link>
                                <Button variant="success" size="md" onClick={handleConfirm}><CheckCircle className="w-4 h-4 mr-1.5" /> Confirm</Button>
                            </>
                        )}
                        <Button variant="danger" size="md" onClick={handleDelete}><Trash2 className="w-4 h-4 mr-1.5" /> Delete</Button>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white flex-shrink-0">
                                <PackageCheck className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{gr.receipt_number}</h1>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[gr.status]}`}>
                                        {gr.status}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                    <span className="flex items-center gap-1.5"><Truck className="w-4 h-4 text-gray-400" /> PO: <span className="font-medium text-blue-600">{gr.purchase_order?.po_number || '—'}</span></span>
                                    <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-gray-400" /> Supplier: <span className="font-medium text-gray-900 dark:text-white">{gr.purchase_order?.supplier?.company_name || '—'}</span></span>
                                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-400" /> Date: <span className="font-medium text-gray-900 dark:text-white">{formatDisplayDate(gr.receipt_date)}</span></span>
                                    
                                    {/* ✅ FIX: displayName प्रयोग गर्ने */}
                                    <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-gray-400" /> Received By: <span className="font-medium text-gray-900 dark:text-white">{displayName}</span></span>
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Branch</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{gr.branch?.branch_name || '—'}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Package className="w-5 h-5 text-emerald-600" /> Reference Details</h3>
                            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div><dt className="text-gray-500 mb-1">Delivery Note #</dt><dd className="font-medium">{gr.delivery_note_number || '—'}</dd></div>
                                <div><dt className="text-gray-500 mb-1">Supplier Invoice #</dt><dd className="font-medium">{gr.supplier_invoice_number || '—'}</dd></div>
                            </dl>
                        </div>

                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><PackageCheck className="w-5 h-5 text-emerald-600" /> Received Items ({gr.items?.length || 0})</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-slate-700/40">
                                        <tr>
                                            <th className="table-th text-left">Item</th>
                                            <th className="table-th text-right">Ordered</th>
                                            <th className="table-th text-right">Received</th>
                                            <th className="table-th text-right">Accepted</th>
                                            <th className="table-th text-right">Rejected</th>
                                            <th className="table-th">Batch</th>
                                            <th className="table-th">Expiry</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {gr.items?.map((item, i) => (
                                            <tr key={item.id || i}>
                                                <td className="table-td">
                                                    <div className="font-medium">{item.purchase_order_item?.item_name || '—'}</div>
                                                    {item.remarks && <div className="text-xs text-gray-500 mt-0.5">{item.remarks}</div>}
                                                </td>
                                                <td className="table-td text-right text-gray-500">{formatNumber(item.purchase_order_item?.quantity, 2)}</td>
                                                <td className="table-td text-right font-semibold text-blue-600">{formatNumber(item.received_quantity, 2)}</td>
                                                <td className="table-td text-right text-emerald-600">{formatNumber(item.accepted_quantity, 2)}</td>
                                                <td className="table-td text-right text-red-600">{formatNumber(item.rejected_quantity, 2)}</td>
                                                <td className="table-td text-sm">{item.batch_number || '—'}</td>
                                                <td className="table-td text-sm">{item.expiry_date ? formatDisplayDate(item.expiry_date) : '—'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Remarks</h3>
                            {gr.remarks ? (
                                <p className="text-sm whitespace-pre-line bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-slate-700">{gr.remarks}</p>
                            ) : <p className="text-sm text-gray-400 italic">No remarks provided.</p>}
                        </div>

                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Audit Trail</h3>
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between"><dt className="text-gray-500">Received By</dt><dd className="font-medium">{displayName}</dd></div>
                                <div className="flex justify-between"><dt className="text-gray-500">Created At</dt><dd className="font-medium">{formatDisplayDate(gr.created_at)}</dd></div>
                                <div className="flex justify-between"><dt className="text-gray-500">Last Updated</dt><dd className="font-medium">{formatDisplayDate(gr.updated_at)}</dd></div>
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}