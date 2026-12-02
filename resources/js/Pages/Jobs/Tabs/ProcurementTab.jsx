import React from 'react';
import { Link } from '@inertiajs/react';
import { ShoppingCart, FileText, DollarSign, Package, TrendingUp } from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const PR_STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    converted: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
};

const PO_STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    pending_approval: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    approved: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    sent: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    received: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function ProcurementTab({ job }) {
    const purchaseRequests = job.purchase_requests ?? [];
    const purchaseOrders = job.purchase_orders ?? [];
    
    const totalPRCount = purchaseRequests.length;
    const totalPOCount = purchaseOrders.length;
    const totalPOAmount = purchaseOrders.reduce((sum, po) => sum + Number(po.total_amount || 0), 0);

    return (
        <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="card p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Purchase Requests</p>
                            <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{totalPRCount}</p>
                        </div>
                        <FileText className="w-10 h-10 text-blue-500 opacity-50" />
                    </div>
                </div>

                <div className="card p-4 bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 border border-indigo-200 dark:border-indigo-800">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Purchase Orders</p>
                            <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">{totalPOCount}</p>
                        </div>
                        <ShoppingCart className="w-10 h-10 text-indigo-500 opacity-50" />
                    </div>
                </div>

                <div className="card p-4 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 border border-emerald-200 dark:border-emerald-800">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Total Procurement Cost</p>
                            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                                {job.currency?.code} {formatNumber(totalPOAmount, 2)}
                            </p>
                        </div>
                        <DollarSign className="w-10 h-10 text-emerald-500 opacity-50" />
                    </div>
                </div>
            </div>

         
            <div className="card">
                <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        Purchase Requests ({totalPRCount})
                    </h3>
                </div>
                {totalPRCount > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th">PR Number</th>
                                    <th className="table-th">Department</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Priority</th>
                                    <th className="table-th text-right">Est. Amount</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {purchaseRequests.map((pr) => (
                                    <tr key={pr.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td font-mono text-sm font-medium">{pr.request_number}</td>
                                        <td className="table-td text-sm">{pr.department?.department_name || '—'}</td>
                                        <td className="table-td text-sm">{formatDisplayDate(pr.request_date)}</td>
                                        <td className="table-td">
                                            <span className={`text-xs px-2 py-0.5 rounded capitalize ${pr.priority === 'urgent' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                                                {pr.priority}
                                            </span>
                                        </td>
                                        <td className="table-td text-right text-sm font-medium">
                                            {pr.currency?.code} {formatNumber(pr.estimated_amount, 2)}
                                        </td>
                                        <td className="table-td">
                                            <span className={`text-xs px-2 py-0.5 rounded capitalize font-medium ${PR_STATUS_COLORS[pr.status]}`}>
                                                {pr.status}
                                            </span>
                                        </td>
                                        <td className="table-td text-right">
                                            <Link 
                                                href={route('procurement.purchase-requests.show', pr.id)}
                                                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                            >
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                        <FileText className="w-12 h-12 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">No purchase requests linked to this job</p>
                    </div>
                )}
            </div>

      
            <div className="card">
                <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <ShoppingCart className="w-5 h-5 text-indigo-600" />
                        Purchase Orders ({totalPOCount})
                    </h3>
                </div>
                {totalPOCount > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th">PO Number</th>
                                    <th className="table-th">Supplier</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Items</th>
                                    <th className="table-th text-right">Total Amount</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {purchaseOrders.map((po) => (
                                    <tr key={po.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td font-mono text-sm font-medium">{po.po_number}</td>
                                        <td className="table-td text-sm">{po.supplier?.company_name || '—'}</td>
                                        <td className="table-td text-sm">{formatDisplayDate(po.order_date)}</td>
                                        <td className="table-td">
                                            <div className="flex items-center gap-1">
                                                <Package className="w-4 h-4 text-gray-400" />
                                                <span className="text-sm">{po.items?.length || 0} items</span>
                                            </div>
                                        </td>
                                        <td className="table-td text-right text-sm font-semibold">
                                            {po.currency?.code} {formatNumber(po.total_amount, 2)}
                                        </td>
                                        <td className="table-td">
                                            <span className={`text-xs px-2 py-0.5 rounded capitalize font-medium ${PO_STATUS_COLORS[po.status]}`}>
                                                {po.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="table-td text-right">
                                            <Link 
                                                href={route('procurement.purchase-orders.show', po.id)}
                                                className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                                            >
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-gray-50 dark:bg-slate-700/40 font-semibold">
                                <tr>
                                    <td colSpan="4" className="table-td text-right">Total Procurement Cost:</td>
                                    <td className="table-td text-right text-lg text-emerald-600 dark:text-emerald-400">
                                        {job.currency?.code} {formatNumber(totalPOAmount, 2)}
                                    </td>
                                    <td colSpan="2"></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                ) : (
                    <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                        <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">No purchase orders linked to this job</p>
                    </div>
                )}
            </div>

       
            {job.estimated_revenue > 0 && (
                <div className="card p-6 bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-900/20 dark:to-blue-900/20 border border-emerald-200 dark:border-emerald-800">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-emerald-600" />
                        Job Profitability Summary
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Estimated Revenue</p>
                            <p className="text-xl font-bold text-emerald-600">
                                {job.currency?.code} {formatNumber(job.estimated_revenue, 2)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Procurement Cost</p>
                            <p className="text-xl font-bold text-red-600">
                                {job.currency?.code} {formatNumber(totalPOAmount, 2)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Remaining Budget</p>
                            <p className="text-xl font-bold text-blue-600">
                                {job.currency?.code} {formatNumber(job.estimated_revenue - totalPOAmount, 2)}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}