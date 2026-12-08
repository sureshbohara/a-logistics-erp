import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { Package, ArrowLeft, Calendar, ArrowRight, Warehouse, User, CheckCircle } from 'lucide-react';
import { formatDisplayDate } from '@/Utils/date';
const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700',
    in_transit: 'bg-blue-100 text-blue-700',
    received: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
};

export default function StockTransferShow({ stockTransfer }) {
    const handleReceive = () => {
        if (confirm('Mark this transfer as received? Stock will be added to destination warehouse.')) {
            router.post(route('inventory.stock-transfers.receive', stockTransfer.id), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout title={`Stock Transfer: ${stockTransfer.transfer_number}`}>
            <Head title={stockTransfer.transfer_number} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Inventory"
                        subTitle={stockTransfer.transfer_number}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Stock Transfers', href: route('inventory.stock-transfers.index') },
                        ]}
                    />
                    <div className="flex gap-2">
                        <Link href={route('inventory.stock-transfers.index')}>
                            <Button variant="secondary" size="md">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>
                        {stockTransfer.status === 'in_transit' && (
                            <Button variant="primary" size="md" onClick={handleReceive}>
                                <CheckCircle className="w-4 h-4 mr-1.5" /> Mark Received
                            </Button>
                        )}
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white flex-shrink-0">
                            <Package className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">
                                    {stockTransfer.transfer_number}
                                </h1>
                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[stockTransfer.status]}`}>
                                    {stockTransfer.status?.replace('_', ' ')}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                <span className="flex items-center gap-1">
                                    {formatDisplayDate(stockTransfer.transfer_date)}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Warehouse className="w-4 h-4" />
                                    {stockTransfer.from_warehouse?.name}
                                    <ArrowRight className="w-4 h-4 mx-1" />
                                    {stockTransfer.to_warehouse?.name}
                                </span>
                                <span className="flex items-center gap-1">
                                    <User className="w-4 h-4" />
                                    By: {stockTransfer.transferred_by_user?.username}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                        <h3 className="text-lg font-bold flex items-center gap-2">
                            <Package className="w-5 h-5 text-blue-500" />
                            Transferred Items ({stockTransfer.items?.length || 0})
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th text-left">Item</th>
                                    <th className="table-th text-right">Transferred</th>
                                    <th className="table-th text-right">Received</th>
                                    <th className="table-th text-left">Remarks</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {stockTransfer.items?.map((item) => (
                                    <tr key={item.id}>
                                        <td className="table-td">
                                            <p className="font-medium">{item.inventory_item?.item_name}</p>
                                            <p className="text-xs text-gray-500 font-mono">{item.inventory_item?.item_code}</p>
                                        </td>
                                        <td className="table-td text-right font-semibold">
                                            {item.quantity} {item.inventory_item?.unit}
                                        </td>
                                        <td className="table-td text-right">
                                            <span className={`font-semibold ${
                                                parseFloat(item.received_quantity) >= parseFloat(item.quantity)
                                                    ? 'text-emerald-600'
                                                    : 'text-amber-600'
                                            }`}>
                                                {item.received_quantity} {item.inventory_item?.unit}
                                            </span>
                                        </td>
                                        <td className="table-td text-sm text-gray-500">{item.remarks || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                     {stockTransfer.remarks && (
                    <div className="p-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Remarks</h3>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{stockTransfer.remarks}</p>
                    </div>
                )}

                </div>

               
            </div>
        </AppLayout>
    );
}