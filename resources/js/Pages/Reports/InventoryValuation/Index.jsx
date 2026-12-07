import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Package, DollarSign, AlertTriangle, Download, Filter } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

const formatCurrency = (amount) => `NPR ${parseFloat(amount || 0).toLocaleString()}`;

export default function InventoryValuationIndex({ filters = {}, data }) {
    const [filterData, setFilterData] = useState({
        warehouse_id: filters.warehouse_id || '',
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.inventory-valuation.index'), filterData, { preserveState: true, preserveScroll: true });
    };

    const handleExport = () => {
        const params = new URLSearchParams(filterData).toString();
        window.location.href = `${route('reports.inventory-valuation.export')}?${params}`;
    };

    return (
        <AppLayout title="Inventory Valuation Report">
            <Head title="Inventory Valuation" />
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Reports" subTitle="Inventory Valuation" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Inventory Valuation', href: route('reports.inventory-valuation.index') },
                    ]} />
                    <Button variant="secondary" size="md" onClick={handleExport}>
                        <Download className="w-4 h-4 mr-1.5" /> Export CSV
                    </Button>
                </div>

                <div className="card p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput 
                            label="Warehouse" 
                            name="warehouse_id" 
                            type="select"
                            value={filterData.warehouse_id} 
                            onChange={(v) => setFilterData({ ...filterData, warehouse_id: v })} 
                            options={[{ value: '', label: 'All Warehouses' }, ...(data.warehouses || [])]}
                        />
                        <div className="flex items-end">
                            <Button type="submit" variant="primary" className="w-full md:w-ful py-3">
                                <Filter className="w-4 h-4 mr-1.5" /> Apply Filters
                            </Button>
                        </div>
                    </form>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="card p-5">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600">
                                <Package className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Items</p>
                                <h3 className="text-2xl font-bold">{data.summary?.total_items || 0}</h3>
                            </div>
                        </div>
                    </div>
                    <div className="card p-5">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600">
                                <DollarSign className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Inventory Value</p>
                                <h3 className="text-2xl font-bold">{formatCurrency(data.summary?.total_value)}</h3>
                            </div>
                        </div>
                    </div>
                    <div className="card p-5">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-3 rounded-xl bg-gradient-to-br from-red-500 to-red-600">
                                <AlertTriangle className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Low Stock Items</p>
                                <h3 className="text-2xl font-bold text-red-600">{data.summary?.low_stock_items || 0}</h3>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th text-left">Item Name / Code</th>
                                    <th className="table-th text-left">Category</th>
                                    <th className="table-th text-left">Warehouse</th>
                                    <th className="table-th text-right">Stock</th>
                                    <th className="table-th text-right">Unit Cost</th>
                                    <th className="table-th text-right">Total Value</th>
                                    <th className="table-th text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {data.items?.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">
                                            <p className="font-medium text-gray-900 dark:text-white">{item.item_name}</p>
                                            <p className="text-xs text-gray-500 font-mono">{item.item_code || 'N/A'}</p>
                                        </td>
                                        <td className="table-td text-sm">{item.category}</td>
                                        <td className="table-td text-sm">{item.warehouse}</td>
                                        <td className="table-td text-right font-semibold">{item.current_stock} {item.unit}</td>
                                        <td className="table-td text-right">{formatCurrency(item.cost_price)}</td>
                                        <td className="table-td text-right font-bold text-emerald-600">{formatCurrency(item.total_value)}</td>
                                        <td className="table-td text-center">
                                            {item.is_low_stock ? (
                                                <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-red-100 text-red-700 font-medium">
                                                    <AlertTriangle className="w-3 h-3" /> Low
                                                </span>
                                            ) : (
                                                <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">OK</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {data.items?.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-12 text-center text-gray-500">No inventory items found.</td>
                                    </tr>
                                )}
                            </tbody>
                            {data.items?.length > 0 && (
                                <tfoot className="bg-gray-50 dark:bg-slate-800 border-t-2 border-gray-300 dark:border-slate-600">
                                    <tr>
                                        <td colSpan="5" className="table-td text-right font-bold text-gray-900 dark:text-white">TOTAL VALUATION</td>
                                        <td className="table-td text-right font-bold text-emerald-600 text-lg">{formatCurrency(data.summary?.total_value)}</td>
                                        <td></td>
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}