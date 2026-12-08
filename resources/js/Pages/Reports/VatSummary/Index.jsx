import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Download, Filter, Receipt, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

const formatCurrency = (amount) => {
    return `NPR ${parseFloat(amount || 0).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};

export default function VatSummaryIndex({ filters = {}, data }) {
    const [filterData, setFilterData] = useState({
        date_from: filters.date_from || new Date().toISOString().split('T')[0].slice(0, 8) + '01',
        date_to: filters.date_to || new Date().toISOString().split('T')[0],
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.vat-summary.index'), filterData, { 
            preserveState: true, 
            preserveScroll: true 
        });
    };

    const handleExport = () => {
        const params = new URLSearchParams(filterData).toString();
        window.location.href = `${route('reports.vat-summary.export')}?${params}`;
    };

    const summary = data?.summary || {
        total_output_vat: 0,
        total_input_vat: 0,
        net_vat_payable: 0,
        net_vat_status: 'payable',
    };

    const outputVat = data?.output_vat || [];
    const inputVat = data?.input_vat || [];

    return (
        <AppLayout title="VAT Summary Report">
            <Head title="VAT Summary" />
            
            <div className="space-y-3">
       
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Reports" 
                        subTitle="VAT Summary" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'VAT Summary', href: route('reports.vat-summary.index') },
                        ]} 
                    />
                    <Button variant="secondary" size="md" onClick={handleExport}>
                        <Download className="w-4 h-4 mr-1.5" /> Export CSV
                    </Button>
                </div>

          
                <div className="card p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                        <FormInput 
                            label="From Date" 
                            name="date_from" 
                            type="date"
                            value={filterData.date_from} 
                            onChange={(v) => setFilterData({ ...filterData, date_from: v })} 
                            required
                        />
                        <FormInput 
                            label="To Date" 
                            name="date_to" 
                            type="date"
                            value={filterData.date_to} 
                            onChange={(v) => setFilterData({ ...filterData, date_to: v })} 
                            required
                        />
                        <Button type="submit" variant="primary" className="w-full py-2.5">
                            <Filter className="w-4 h-4 mr-1.5" /> Apply Filters
                        </Button>
                    </form>
                </div>

        
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="card p-5 border-l-4 border-red-500">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                                <TrendingUp className="w-5 h-5 text-red-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Output VAT (Sales)</p>
                                <h3 className="text-xl font-bold text-red-600">
                                    {formatCurrency(summary.total_output_vat)}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className="card p-5 border-l-4 border-emerald-500">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                                <TrendingDown className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Input VAT (Purchase)</p>
                                <h3 className="text-xl font-bold text-emerald-600">
                                    {formatCurrency(summary.total_input_vat)}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className={`card p-5 border-l-4 ${summary.net_vat_payable >= 0 ? 'border-blue-500' : 'border-purple-500'}`}>
                        <div className="flex items-center gap-3 mb-2">
                            <div className={`p-2 rounded-lg ${summary.net_vat_payable >= 0 ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-purple-100 dark:bg-purple-900/30'}`}>
                                <Wallet className={`w-5 h-5 ${summary.net_vat_payable >= 0 ? 'text-blue-600' : 'text-purple-600'}`} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Net VAT {summary.net_vat_status === 'payable' ? 'Payable' : 'Receivable'}
                                </p>
                                <h3 className={`text-xl font-bold ${summary.net_vat_payable >= 0 ? 'text-blue-600' : 'text-purple-600'}`}>
                                    {formatCurrency(Math.abs(summary.net_vat_payable))}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>

             
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
                    <div className="card overflow-hidden">
                        <div className="p-4 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800">
                            <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5" />
                                Output VAT (Sales)
                            </h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-slate-700/40">
                                    <tr>
                                        <th className="table-th text-left">Tax Rate</th>
                                        <th className="table-th text-right">Taxable Amount</th>
                                        <th className="table-th text-right">VAT Amount</th>
                                        <th className="table-th text-center">Invoices</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                    {outputVat.length > 0 ? (
                                        outputVat.map((vat, index) => (
                                            <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                                <td className="table-td font-semibold text-red-600">{vat.rate}%</td>
                                                <td className="table-td text-right">{formatCurrency(vat.taxable_amount)}</td>
                                                <td className="table-td text-right font-semibold">{formatCurrency(vat.vat_amount)}</td>
                                                <td className="table-td text-center">{vat.invoice_count}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                                                No sales VAT found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                                <tfoot className="bg-red-50 dark:bg-red-900/20 border-t-2 border-red-200 dark:border-red-800">
                                    <tr>
                                        <td className="table-td font-bold text-gray-900 dark:text-white">TOTAL</td>
                                        <td className="table-td text-right font-bold">
                                            {formatCurrency(outputVat.reduce((sum, v) => sum + v.taxable_amount, 0))}
                                        </td>
                                        <td className="table-td text-right font-bold text-red-600">
                                            {formatCurrency(summary.total_output_vat)}
                                        </td>
                                        <td className="table-td text-center font-bold">
                                            {outputVat.reduce((sum, v) => sum + v.invoice_count, 0)}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>

                    {/* Input VAT Table */}
                    <div className="card overflow-hidden">
                        <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border-b border-emerald-200 dark:border-emerald-800">
                            <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                                <TrendingDown className="w-5 h-5" />
                                Input VAT (Purchase)
                            </h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-slate-700/40">
                                    <tr>
                                        <th className="table-th text-left">Tax Rate</th>
                                        <th className="table-th text-right">Taxable Amount</th>
                                        <th className="table-th text-right">VAT Amount</th>
                                        <th className="table-th text-center">Bills</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                    {inputVat.length > 0 ? (
                                        inputVat.map((vat, index) => (
                                            <tr key={index} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                                <td className="table-td font-semibold text-emerald-600">{vat.rate}%</td>
                                                <td className="table-td text-right">{formatCurrency(vat.taxable_amount)}</td>
                                                <td className="table-td text-right font-semibold">{formatCurrency(vat.vat_amount)}</td>
                                                <td className="table-td text-center">{vat.bill_count}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                                                No purchase VAT found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                                <tfoot className="bg-emerald-50 dark:bg-emerald-900/20 border-t-2 border-emerald-200 dark:border-emerald-800">
                                    <tr>
                                        <td className="table-td font-bold text-gray-900 dark:text-white">TOTAL</td>
                                        <td className="table-td text-right font-bold">
                                            {formatCurrency(inputVat.reduce((sum, v) => sum + v.taxable_amount, 0))}
                                        </td>
                                        <td className="table-td text-right font-bold text-emerald-600">
                                            {formatCurrency(summary.total_input_vat)}
                                        </td>
                                        <td className="table-td text-center font-bold">
                                            {inputVat.reduce((sum, v) => sum + v.bill_count, 0)}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </div>

           
                <div className={`card p-6 ${summary.net_vat_payable >= 0 ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' : 'bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800'}`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className={`text-lg font-bold ${summary.net_vat_payable >= 0 ? 'text-blue-700 dark:text-blue-400' : 'text-purple-700 dark:text-purple-400'}`}>
                                Net VAT {summary.net_vat_status === 'payable' ? 'Payable to IRD' : 'Receivable from IRD'}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                                Output VAT - Input VAT = Net VAT
                            </p>
                        </div>
                        <div className="text-right">
                            <p className={`text-3xl font-bold ${summary.net_vat_payable >= 0 ? 'text-blue-600' : 'text-purple-600'}`}>
                                {formatCurrency(Math.abs(summary.net_vat_payable))}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}