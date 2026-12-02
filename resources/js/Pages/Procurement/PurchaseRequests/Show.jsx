import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { FileText, Pencil, Trash2, CheckCircle, User, Calendar, DollarSign } from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/utils/date';

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    converted: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
};


export default function PurchaseRequestShow({ purchaseRequest }) {


   const getUserName = (user) => {
        if (!user || typeof user !== 'object') return 'N/A';
        if (user.name) return user.name;
        if (user.first_name || user.last_name) {
            return `${user.first_name || ''} ${user.last_name || ''}`.trim();
        }
        if (user.email) return user.email;
        return 'Unknown User';
    };

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this purchase request?')) {
            router.delete(route('procurement.purchase-requests.destroy', purchaseRequest.id), { preserveScroll: true });
        }
    };
    const handleApprove = () => {
        if (confirm('Are you sure you want to approve this purchase request?')) {
            router.post(route('procurement.purchase-requests.approve', purchaseRequest.id), {}, { preserveScroll: true });
        }
    };

   const requestedBy = purchaseRequest.requested_by;
   const approvedBy = purchaseRequest.approved_by;

    return (
        <AppLayout title={`PR: ${purchaseRequest.request_number}`}>
            <Head title={`PR: ${purchaseRequest.request_number}`} />
            
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Procurement" subTitle={purchaseRequest.request_number} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Purchase Requests', href: route('procurement.purchase-requests.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Link href={route('procurement.purchase-requests.index')}>
                            <Button variant="secondary" size="md">Back</Button>
                        </Link>
                        
                        {(purchaseRequest.status === 'draft' || purchaseRequest.status === 'pending') && (
                            <>
                                <Link href={route('procurement.purchase-requests.edit', purchaseRequest.id)}>
                                    <Button variant="primary" size="md">
                                        <Pencil className="w-4 h-4 mr-1.5" /> Edit
                                    </Button>
                                </Link>
                                <Button variant="success" size="md" onClick={handleApprove}>
                                    <CheckCircle className="w-4 h-4 mr-1.5" /> Approve
                                </Button>
                            </>
                        )}
                        
                        <Button variant="danger" size="md" onClick={handleDelete}>
                            <Trash2 className="w-4 h-4 mr-1.5" /> Delete
                        </Button>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white flex-shrink-0">
                                <FileText className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">
                                        {purchaseRequest.request_number}
                                    </h1>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[purchaseRequest.status]}`}>
                                        {purchaseRequest.status}
                                    </span>
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 capitalize">
                                        {purchaseRequest.priority} Priority
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                    <span className="flex items-center gap-1.5">
                                        <User className="w-4 h-4 text-gray-400" /> 
                                        Requested by: <span className="font-medium text-gray-900 dark:text-white">{getUserName(requestedBy)}</span>
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Calendar className="w-4 h-4 text-gray-400" /> 
                                        Date: <span className="font-medium text-gray-900 dark:text-white">{formatDisplayDate(purchaseRequest.request_date)}</span>
                                    </span>
                                    {approvedBy && (
                                        <span className="flex items-center gap-1.5">
                                            <CheckCircle className="w-4 h-4 text-emerald-500" /> 
                                            Approved by: <span className="font-medium text-gray-900 dark:text-white">{getUserName(approvedBy)}</span>
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Estimated Amount</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white">
                                {purchaseRequest.currency?.code} {formatNumber(purchaseRequest.estimated_amount, 2)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-blue-600" /> Request Details
                            </h3>
                            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div>
                                    <dt className="text-gray-500 dark:text-gray-400 mb-1">Department</dt>
                                    <dd className="font-medium text-gray-900 dark:text-white">{purchaseRequest.department?.department_name || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-gray-500 dark:text-gray-400 mb-1">Branch</dt>
                                    <dd className="font-medium text-gray-900 dark:text-white">{purchaseRequest.branch?.branch_name || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-gray-500 dark:text-gray-400 mb-1">Linked Job</dt>
                                    <dd className="font-medium text-gray-900 dark:text-white">{purchaseRequest.job?.job_number || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-gray-500 dark:text-gray-400 mb-1">Required Date</dt>
                                    <dd className="font-medium text-gray-900 dark:text-white">{purchaseRequest.required_date ? formatDisplayDate(purchaseRequest.required_date) : '—'}</dd>
                                </div>
                            </dl>
                            {purchaseRequest.purpose && (
                                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <dt className="text-gray-500 dark:text-gray-400 text-sm mb-1">Purpose</dt>
                                    <dd className="text-gray-900 dark:text-white whitespace-pre-line">{purchaseRequest.purpose}</dd>
                                </div>
                            )}
                        </div>

                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <DollarSign className="w-5 h-5 text-blue-600" /> Requested Items ({purchaseRequest.items?.length || 0})
                            </h3>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-slate-700/40">
                                        <tr>
                                            <th className="table-th text-left">Item Name</th>
                                            <th className="table-th text-left">Description</th>
                                            <th className="table-th text-right">Qty</th>
                                            <th className="table-th text-right">Unit</th>
                                            <th className="table-th text-right">Est. Price</th>
                                            <th className="table-th text-right">Est. Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {purchaseRequest.items?.map((item, index) => (
                                            <tr key={item.id || index}>
                                                <td className="table-td font-medium">{item.item_name}</td>
                                                <td className="table-td text-gray-600 dark:text-gray-300">{item.description || '—'}</td>
                                                <td className="table-td text-right">{formatNumber(item.quantity, 2)}</td>
                                                <td className="table-td text-right">{item.unit}</td>
                                                <td className="table-td text-right">{formatNumber(item.estimated_unit_price, 2)}</td>
                                                <td className="table-td text-right font-semibold">{formatNumber(item.estimated_total, 2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="bg-gray-50 dark:bg-slate-700/40 font-semibold">
                                        <tr>
                                            <td colSpan="5" className="table-td text-right">Total Estimated Amount:</td>
                                            <td className="table-td text-right text-blue-600 dark:text-blue-400">
                                                {purchaseRequest.currency?.code} {formatNumber(purchaseRequest.estimated_amount, 2)}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Remarks</h3>
                            {purchaseRequest.remarks ? (
                                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-slate-700">
                                    {purchaseRequest.remarks}
                                </p>
                            ) : (
                                <p className="text-sm text-gray-400 italic">No remarks provided.</p>
                            )}
                        </div>

                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Audit Trail</h3>
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <dt className="text-gray-500 dark:text-gray-400">Created At</dt>
                                    <dd className="font-medium text-gray-900 dark:text-white">{formatDisplayDate(purchaseRequest.created_at)}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-500 dark:text-gray-400">Last Updated</dt>
                                    <dd className="font-medium text-gray-900 dark:text-white">{formatDisplayDate(purchaseRequest.updated_at)}</dd>
                                </div>
                                {purchaseRequest.approved_at && (
                                    <div className="flex justify-between pt-3 border-t border-gray-200 dark:border-slate-700">
                                        <dt className="text-gray-500 dark:text-gray-400">Approved At</dt>
                                        <dd className="font-medium text-emerald-600 dark:text-emerald-400">{formatDisplayDate(purchaseRequest.approved_at)}</dd>
                                    </div>
                                )}
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}