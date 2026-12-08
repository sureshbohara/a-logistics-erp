import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { Package, ArrowLeft, Calendar, Briefcase, Warehouse, User, FileText, MessageSquare } from 'lucide-react';
import { formatDisplayDate } from '@/Utils/date';
export default function MaterialIssueShow({ materialIssue }) {
    let totalCost = 0;
    
    if (materialIssue.items && Array.isArray(materialIssue.items)) {
        totalCost = materialIssue.items.reduce((sum, item) => {
            return sum + parseFloat(item.total_cost || 0);
        }, 0);
    }
    const issuedByName = materialIssue.issuedByUser?.username || materialIssue.issued_by_user?.username || 'System';
    return (
        <AppLayout title={`Material Issue: ${materialIssue.issue_number}`}>
            <Head title={materialIssue.issue_number} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Inventory"
                        subTitle={materialIssue.issue_number}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Material Issues', href: route('inventory.material-issues.index') },
                        ]}
                    />
                    <Link href={route('inventory.material-issues.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white flex-shrink-0">
                            <Package className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">
                                    {materialIssue.issue_number}
                                </h1>
                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                                    materialIssue.status === 'issued' ? 'bg-emerald-100 text-emerald-700' :
                                    materialIssue.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                    'bg-gray-100 text-gray-700'
                                }`}>
                                    {materialIssue.status}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                     {formatDisplayDate(materialIssue.issue_date)}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Warehouse className="w-4 h-4" />
                                    {materialIssue.warehouse?.name}
                                </span>
                                {materialIssue.job && (
                                    <span className="flex items-center gap-1">
                                        <Briefcase className="w-4 h-4" />
                                        {materialIssue.job.job_number}
                                    </span>
                                )}
                                <span className="flex items-center gap-1">
                                    <User className="w-4 h-4" />
                                    Issued by: {issuedByName}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center">
                        <h3 className="text-lg font-bold flex items-center gap-2">
                            <Package className="w-5 h-5 text-amber-500" />
                            Material Issue Details
                        </h3>
                        <div className="text-right">
                            <p className="text-xs text-gray-500">Total Cost</p>
                            <p className="text-xl font-bold text-emerald-600">NPR {totalCost.toLocaleString()}</p>
                        </div>
                    </div>

                    <div className="p-6 space-y-6">
                        {materialIssue.purpose && (
                            <div className="pb-6 border-b border-gray-200 dark:border-slate-700">
                                <div className="flex items-center gap-2 mb-2">
                                    <FileText className="w-4 h-4 text-blue-500" />
                                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                        Purpose
                                    </h4>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 pl-6">
                                    {materialIssue.purpose}
                                </p>
                            </div>
                        )}

                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <Package className="w-4 h-4 text-amber-500" />
                                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Items ({materialIssue.items?.length || 0})
                                </h4>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-slate-700/40">
                                        <tr>
                                            <th className="table-th text-left">Item</th>
                                            <th className="table-th text-right">Quantity</th>
                                            <th className="table-th text-right">Unit Cost</th>
                                            <th className="table-th text-right">Total Cost</th>
                                            <th className="table-th text-left">Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {materialIssue.items?.map((item) => (
                                            <tr key={item.id}>
                                                <td className="table-td">
                                                    <p className="font-medium"> {item.inventoryItem?.item_name || item.inventory_item?.item_name || 'Unknown Item'}</p>
                                                    <p className="text-xs text-gray-500 font-mono">{item.inventoryItem?.item_code}</p>
                                                </td>
                                                <td className="table-td text-right font-semibold">
                                                    {item.quantity} {item.inventoryItem?.unit}
                                                </td>
                                                <td className="table-td text-right">
                                                    NPR {parseFloat(item.unit_cost).toLocaleString()}
                                                </td>
                                                <td className="table-td text-right font-bold text-emerald-600">
                                                    NPR {parseFloat(item.total_cost).toLocaleString()}
                                                </td>
                                                <td className="table-td text-sm text-gray-500">
                                                    {item.remarks || '—'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {materialIssue.remarks && (
                            <div className="pt-6 border-t border-gray-200 dark:border-slate-700">
                                <div className="flex items-center gap-2 mb-2">
                                    <MessageSquare className="w-4 h-4 text-purple-500" />
                                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                        Remarks
                                    </h4>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 pl-6">
                                    {materialIssue.remarks}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}