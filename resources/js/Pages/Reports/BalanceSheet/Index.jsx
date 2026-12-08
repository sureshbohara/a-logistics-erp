import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Download, Filter, Scale, CheckCircle2, AlertCircle } from 'lucide-react';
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

export default function BalanceSheetIndex({ filters = {}, data }) {
    const [filterData, setFilterData] = useState({
        as_of_date: filters.as_of_date || new Date().toISOString().split('T')[0],
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.balance-sheet.index'), filterData, { 
            preserveState: true, 
            preserveScroll: true 
        });
    };

    const handleExport = () => {
        const params = new URLSearchParams(filterData).toString();
        window.location.href = `${route('reports.balance-sheet.export')}?${params}`;
    };

    const summary = data?.summary || {};
    const assets = data?.assets || [];
    const liabilities = data?.liabilities || [];
    const equity = data?.equity || [];

    return (
        <AppLayout title="Balance Sheet">
            <Head title="Balance Sheet" />
            
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Reports" 
                        subTitle="Balance Sheet" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Balance Sheet', href: route('reports.balance-sheet.index') },
                        ]} 
                    />
                    <Button variant="secondary" size="md" onClick={handleExport}>
                        <Download className="w-4 h-4 mr-1.5" /> Export CSV
                    </Button>
                </div>


                <div className="card p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                        <FormInput 
                            label="As of Date" 
                            name="as_of_date" 
                            type="date"
                            value={filterData.as_of_date} 
                            onChange={(v) => setFilterData({ ...filterData, as_of_date: v })} 
                            required
                        />
                        <Button type="submit" variant="primary" className="w-full py-2.5">
                            <Filter className="w-4 h-4 mr-1.5" /> Generate Report
                        </Button>
                    </form>
                </div>

             
                <div className={`card p-4 flex items-center gap-3 ${summary.is_balanced ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'}`}>
                    {summary.is_balanced ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    ) : (
                        <AlertCircle className="w-6 h-6 text-red-600" />
                    )}
                    <div>
                        <h3 className={`font-bold ${summary.is_balanced ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                            {summary.is_balanced ? 'Balance Sheet is BALANCED ✅' : 'Balance Sheet is NOT BALANCED ❌'}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            Assets: {formatCurrency(summary.total_assets)} | 
                            Liabilities + Equity: {formatCurrency(summary.total_liabilities_and_equity)} | 
                            Difference: {formatCurrency(Math.abs(summary.difference || 0))}
                        </p>
                    </div>
                </div>

             
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Assets */}
                    <div className="card overflow-hidden">
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800">
                            <h3 className="text-lg font-bold text-blue-700 dark:text-blue-400">ASSETS</h3>
                        </div>
                        <div className="p-4 space-y-2">
                            {assets.length > 0 ? (
                                <>
                                    {assets.map((asset, i) => (
                                        <div key={i} className="flex justify-between text-sm py-1 border-b border-gray-100 dark:border-slate-700">
                                            <span className="text-gray-700 dark:text-gray-300">
                                                <span className="font-mono text-xs text-gray-500 mr-2">{asset.account_code}</span>
                                                {asset.account_name}
                                            </span>
                                            <span className="font-semibold text-blue-600">{formatCurrency(asset.balance)}</span>
                                        </div>
                                    ))}
                                    <div className="flex justify-between pt-3 mt-3 border-t-2 border-blue-500">
                                        <span className="font-bold text-gray-900 dark:text-white">Total Assets</span>
                                        <span className="font-bold text-lg text-blue-600">{formatCurrency(summary.total_assets)}</span>
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-gray-500 text-center py-8">No assets found</p>
                            )}
                        </div>
                    </div>

           
                    <div className="card overflow-hidden">
                        <div className="p-4 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800">
                            <h3 className="text-lg font-bold text-red-700 dark:text-red-400">LIABILITIES</h3>
                        </div>
                        <div className="p-4 space-y-2">
                            {liabilities.length > 0 ? (
                                <>
                                    {liabilities.map((liability, i) => (
                                        <div key={i} className="flex justify-between text-sm py-1 border-b border-gray-100 dark:border-slate-700">
                                            <span className="text-gray-700 dark:text-gray-300">
                                                <span className="font-mono text-xs text-gray-500 mr-2">{liability.account_code}</span>
                                                {liability.account_name}
                                            </span>
                                            <span className="font-semibold text-red-600">{formatCurrency(liability.balance)}</span>
                                        </div>
                                    ))}
                                    <div className="flex justify-between pt-3 mt-3 border-t-2 border-red-500">
                                        <span className="font-bold text-gray-900 dark:text-white">Total Liabilities</span>
                                        <span className="font-bold text-lg text-red-600">{formatCurrency(summary.total_liabilities)}</span>
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-gray-500 text-center py-8">No liabilities found</p>
                            )}
                        </div>
                    </div>

      
                    <div className="card overflow-hidden">
                        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border-b border-purple-200 dark:border-purple-800">
                            <h3 className="text-lg font-bold text-purple-700 dark:text-purple-400">EQUITY</h3>
                        </div>
                        <div className="p-4 space-y-2">
                            {equity.length > 0 ? (
                                <>
                                    {equity.map((eq, i) => (
                                        <div key={i} className="flex justify-between text-sm py-1 border-b border-gray-100 dark:border-slate-700">
                                            <span className="text-gray-700 dark:text-gray-300">
                                                <span className="font-mono text-xs text-gray-500 mr-2">{eq.account_code}</span>
                                                {eq.account_name}
                                            </span>
                                            <span className="font-semibold text-purple-600">{formatCurrency(eq.balance)}</span>
                                        </div>
                                    ))}
                                    <div className="flex justify-between pt-3 mt-3 border-t-2 border-purple-500">
                                        <span className="font-bold text-gray-900 dark:text-white">Total Equity</span>
                                        <span className="font-bold text-lg text-purple-600">{formatCurrency(summary.total_equity)}</span>
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-gray-500 text-center py-8">No equity found</p>
                            )}
                        </div>
                    </div>
                </div>

      
                <div className="card p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-2 border-blue-200 dark:border-blue-800">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 uppercase font-semibold">Total Assets</p>
                            <p className="text-2xl font-bold text-blue-600 mt-2">{formatCurrency(summary.total_assets)}</p>
                        </div>
                        <div className="border-l border-r border-gray-300 dark:border-slate-600">
                            <p className="text-sm text-gray-600 dark:text-gray-400 uppercase font-semibold">Liabilities + Equity</p>
                            <p className="text-2xl font-bold text-purple-600 mt-2">{formatCurrency(summary.total_liabilities_and_equity)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 uppercase font-semibold">Difference</p>
                            <p className={`text-2xl font-bold mt-2 ${summary.is_balanced ? 'text-emerald-600' : 'text-red-600'}`}>
                                {formatCurrency(Math.abs(summary.difference || 0))}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}