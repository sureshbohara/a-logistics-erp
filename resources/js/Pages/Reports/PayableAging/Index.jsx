import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { ReceiptText, AlertCircle, Filter, DollarSign, Store } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

const formatCurrency = (amount) => {
    return `NPR ${parseFloat(amount || 0).toLocaleString()}`;
};

export default function PayableAgingIndex({ filters = {}, data, suppliers = [] }) {
    const [filterData, setFilterData] = useState({
        as_of_date: filters.as_of_date || new Date().toISOString().split('T')[0],
        supplier_id: filters.supplier_id || '',
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.payable-aging.index'), filterData, { 
            preserveState: true, 
            preserveScroll: true 
        });
    };

    return (
        <AppLayout title="AP Aging Report">
            <Head title="Accounts Payable Aging" />
            <div className="space-y-3">
                <Breadcrumb title="Reports" subTitle="AP Aging" breadcrumbItems={[
                    { label: 'Dashboard', href: route('dashboard') },
                    { label: 'AP Aging', href: route('reports.payable-aging.index') },
                ]} />

                <div className="card p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormInput 
                            label="As of Date" 
                            name="as_of_date" 
                            type="date" 
                            value={filterData.as_of_date} 
                            onChange={(v) => setFilterData({ ...filterData, as_of_date: v })} 
                            required 
                        />
                        <FormInput 
                            label="Supplier" 
                            name="supplier_id" 
                            type="select" 
                            value={filterData.supplier_id} 
                            onChange={(v) => setFilterData({ ...filterData, supplier_id: v })} 
                            options={[{ value: '', label: 'All Suppliers' }, ...suppliers]} 
                        />
                        <div className="flex items-end">
                            <Button type="submit" variant="primary" className="w-full md:w-full py-3">
                                <Filter className="w-4 h-4 mr-1.5" /> Apply Filters
                            </Button>
                        </div>
                    </form>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="card p-5 bg-red-50 dark:bg-red-900/20">
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-xl bg-red-500">
                                <AlertCircle className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-red-700 dark:text-red-300">Over 90 Days</p>
                                <h3 className="text-2xl font-bold text-red-700 dark:text-red-300">
                                    {formatCurrency(data?.summary?.over_90)}
                                </h3>
                            </div>
                        </div>
                    </div>
                    <div className="card p-5">
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600">
                                <DollarSign className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Payable</p>
                                <h3 className="text-2xl font-bold">
                                    {formatCurrency(data?.summary?.total_payable)}
                                </h3>
                            </div>
                        </div>
                    </div>
                    <div className="card p-5">
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600">
                                <Store className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Outstanding Bills</p>
                                <h3 className="text-2xl font-bold">
                                    {data?.summary?.total_bills || 0}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                        <h3 className="text-lg font-bold flex items-center gap-2">
                            <ReceiptText className="w-5 h-5 text-blue-500" /> Supplier-wise Aging
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-blue-50 dark:bg-blue-900/20">
                                <tr>
                                    <th className="table-th text-left">Supplier</th>
                                    <th className="table-th text-right">Current</th>
                                    <th className="table-th text-right">1-30 Days</th>
                                    <th className="table-th text-right">31-60 Days</th>
                                    <th className="table-th text-right">61-90 Days</th>
                                    <th className="table-th text-right">90+ Days</th>
                                    <th className="table-th text-right font-bold">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {data?.suppliers?.map((supplier, index) => (
                                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td font-medium">{supplier.supplier_name}</td>
                                        <td className="table-td text-right text-emerald-600">
                                            {formatCurrency(supplier.current)}
                                        </td>
                                        <td className="table-td text-right text-blue-600">
                                            {formatCurrency(supplier.days_30)}
                                        </td>
                                        <td className="table-td text-right text-amber-600">
                                            {formatCurrency(supplier.days_60)}
                                        </td>
                                        <td className="table-td text-right text-orange-600">
                                            {formatCurrency(supplier.days_90)}
                                        </td>
                                        <td className="table-td text-right text-red-600 font-semibold">
                                            {formatCurrency(supplier.over_90)}
                                        </td>
                                        <td className="table-td text-right font-bold text-gray-900 dark:text-white">
                                            {formatCurrency(supplier.total)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}