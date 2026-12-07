import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Wallet, Users, TrendingDown, TrendingUp, DollarSign, Filter, Building2 } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

const formatCurrency = (amount) => `NPR ${parseFloat(amount || 0).toLocaleString()}`;

export default function PayrollSummaryIndex({ filters = {}, data, branches = [], departments = [], months = [], years = [] }) {
    const [filterData, setFilterData] = useState({
        month: filters.month || String(new Date().getMonth() + 1),
        year: filters.year || String(new Date().getFullYear()),
        branch_id: filters.branch_id || '',
        department_id: filters.department_id || '',
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.payroll-summary.index'), filterData, { preserveState: true, preserveScroll: true });
    };

    const summaryCards = [
        { name: 'Total Employees', value: data?.summary?.total_employees || 0, icon: Users, color: 'from-blue-500 to-blue-600' },
        { name: 'Total Gross', value: formatCurrency(data?.summary?.total_gross), icon: DollarSign, color: 'from-emerald-500 to-emerald-600' },
        { name: 'Total Deductions', value: formatCurrency(data?.summary?.total_deductions), icon: TrendingDown, color: 'from-red-500 to-red-600' },
        { name: 'Total Net Pay', value: formatCurrency(data?.summary?.total_net), icon: Wallet, color: 'from-purple-500 to-purple-600' },
    ];

    return (
        <AppLayout title="Payroll Summary Report">
            <Head title="Payroll Summary" />
            <div className="space-y-3">
                <Breadcrumb title="Reports" subTitle="Payroll Summary" breadcrumbItems={[
                    { label: 'Dashboard', href: route('dashboard') },
                    { label: 'Payroll Summary', href: route('reports.payroll-summary.index') },
                ]} />

                <div className="card p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <FormInput label="Month" name="month" type="select" value={filterData.month} onChange={(v) => setFilterData({ ...filterData, month: v })} options={months} required />
                        <FormInput label="Year" name="year" type="select" value={filterData.year} onChange={(v) => setFilterData({ ...filterData, year: v })} options={years} required />
                        <FormInput label="Branch" name="branch_id" type="select" value={filterData.branch_id} onChange={(v) => setFilterData({ ...filterData, branch_id: v })} options={[{ value: '', label: 'All Branches' }, ...branches]} />
                        <FormInput label="Department" name="department_id" type="select" value={filterData.department_id} onChange={(v) => setFilterData({ ...filterData, department_id: v })} options={[{ value: '', label: 'All Departments' }, ...departments]} />
                        <div className="flex items-end">
                            <Button type="submit" variant="primary" className="w-full py-3">
                                <Filter className="w-4 h-4 mr-1.5" /> Apply
                            </Button>
                        </div>
                    </form>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {summaryCards.map((card, i) => {
                        const Icon = card.icon;
                        return (
                            <div key={i} className="card p-5 hover:shadow-lg transition-shadow">
                                <div className="flex items-center justify-between mb-3">
                                    <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color} shadow-lg`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <p className="text-sm text-gray-500">{card.name}</p>
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{card.value}</h3>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 card overflow-hidden">
                        <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                            <h3 className="text-lg font-bold flex items-center gap-2">
                                <Users className="w-5 h-5 text-purple-500" /> Employee-wise Breakdown
                            </h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px]">
                                <thead className="bg-purple-50 dark:bg-purple-900/20">
                                    <tr>
                                        <th className="table-th text-left">Employee</th>
                                        <th className="table-th text-left">Department</th>
                                        <th className="table-th text-right">Gross</th>
                                        <th className="table-th text-right">Deductions</th>
                                        <th className="table-th text-right">Net Pay</th>
                                        <th className="table-th text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                    {data?.employees?.map((emp) => (
                                        <tr key={emp.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                            <td className="table-td">
                                                <p className="font-medium text-gray-900 dark:text-white">{emp.employee_name}</p>
                                                <p className="text-xs text-gray-500 font-mono">{emp.employee_code}</p>
                                            </td>
                                            <td className="table-td text-sm">{emp.department}</td>
                                            <td className="table-td text-right font-semibold text-emerald-600">{formatCurrency(emp.gross_salary)}</td>
                                            <td className="table-td text-right text-red-600">{formatCurrency(emp.total_deductions)}</td>
                                            <td className="table-td text-right font-bold text-purple-600">{formatCurrency(emp.net_salary)}</td>
                                            <td className="table-td text-center">
                                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                                    emp.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                                }`}>
                                                    {emp.payment_status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="card p-6">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Building2 className="w-5 h-5 text-blue-500" /> Department Summary
                        </h3>
                        <div className="space-y-3">
                            {data?.department_breakdown?.map((dept, i) => (
                                <div key={i} className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                                    <p className="font-semibold text-sm text-gray-900 dark:text-white">{dept.department}</p>
                                    <p className="text-xs text-gray-500 mt-1">{dept.count} employees</p>
                                    <div className="flex justify-between mt-2 text-sm">
                                        <span className="text-gray-600">Net:</span>
                                        <span className="font-bold text-blue-600">{formatCurrency(dept.total_net)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}