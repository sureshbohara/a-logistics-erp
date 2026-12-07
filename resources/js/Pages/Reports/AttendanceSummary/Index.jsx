import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Clock, Users, CheckCircle2, XCircle, Calendar, Filter, TrendingUp } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import FormInput from '@/Components/Shared/FormInput';

export default function AttendanceSummaryIndex({ filters = {}, data, branches = [], departments = [] }) {
    const [filterData, setFilterData] = useState({
        date_from: filters.date_from || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        date_to: filters.date_to || new Date().toISOString().split('T')[0],
        branch_id: filters.branch_id || '',
        department_id: filters.department_id || '',
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.attendance-summary.index'), filterData, { preserveState: true, preserveScroll: true });
    };

    const cards = [
        { name: 'Total Employees', value: data?.summary?.total || 0, icon: Users, color: 'from-blue-500 to-blue-600' },
        { name: 'Total Present Days', value: data?.summary?.total_present || 0, icon: CheckCircle2, color: 'from-emerald-500 to-emerald-600' },
        { name: 'Total Overtime (hrs)', value: data?.summary?.total_overtime || 0, icon: Clock, color: 'from-purple-500 to-purple-600' },
        { name: 'Avg Attendance Rate', value: `${data?.summary?.avg_rate || 0}%`, icon: TrendingUp, color: 'from-amber-500 to-amber-600' },
    ];

    return (
        <AppLayout title="Attendance Summary">
            <Head title="Attendance Summary" />
            <div className="space-y-3">
                <Breadcrumb title="Reports" subTitle="Attendance Summary" breadcrumbItems={[
                    { label: 'Dashboard', href: route('dashboard') },
                    { label: 'Attendance', href: route('reports.attendance-summary.index') },
                ]} />

                <div className="card p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <FormInput label="From Date" name="date_from" type="date" value={filterData.date_from} onChange={(v) => setFilterData({ ...filterData, date_from: v })} required />
                        <FormInput label="To Date" name="date_to" type="date" value={filterData.date_to} onChange={(v) => setFilterData({ ...filterData, date_to: v })} required />
                        <FormInput label="Branch" name="branch_id" type="select" value={filterData.branch_id} onChange={(v) => setFilterData({ ...filterData, branch_id: v })} options={[{ value: '', label: 'All' }, ...branches]} />
                        <FormInput label="Department" name="department_id" type="select" value={filterData.department_id} onChange={(v) => setFilterData({ ...filterData, department_id: v })} options={[{ value: '', label: 'All' }, ...departments]} />
                        <div className="flex items-end">
                            <Button type="submit" variant="primary" className="w-full py-3">
                                <Filter className="w-4 h-4 mr-1.5" /> Apply
                            </Button>
                        </div>
                    </form>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {cards.map((card, i) => {
                        const Icon = card.icon;
                        return (
                            <div key={i} className="card p-5">
                                <div className="flex items-center gap-3">
                                    <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color}`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">{card.name}</p>
                                        <h3 className="text-2xl font-bold">{card.value}</h3>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="card overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                        <h3 className="text-lg font-bold flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-blue-500" /> Employee-wise Attendance
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-blue-50 dark:bg-blue-900/20">
                                <tr>
                                    <th className="table-th text-left">Employee</th>
                                    <th className="table-th text-left">Department</th>
                                    <th className="table-th text-center text-emerald-600">Present</th>
                                    <th className="table-th text-center text-red-600">Absent</th>
                                    <th className="table-th text-center text-blue-600">Leave</th>
                                    <th className="table-th text-center text-amber-600">Late</th>
                                    <th className="table-th text-right">Overtime (hrs)</th>
                                    <th className="table-th text-right font-bold">Attendance %</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {data?.employees?.map((emp) => (
                                    <tr key={emp.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">
                                            <p className="font-medium">{emp.name}</p>
                                            <p className="text-xs text-gray-500 font-mono">{emp.code}</p>
                                        </td>
                                        <td className="table-td text-sm">{emp.department}</td>
                                        <td className="table-td text-center font-semibold text-emerald-600">{emp.present}</td>
                                        <td className="table-td text-center font-semibold text-red-600">{emp.absent}</td>
                                        <td className="table-td text-center text-blue-600">{emp.leave}</td>
                                        <td className="table-td text-center text-amber-600">{emp.late}</td>
                                        <td className="table-td text-right text-purple-600">{emp.overtime}</td>
                                        <td className="table-td text-right">
                                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ${
                                                emp.rate >= 80 ? 'bg-emerald-100 text-emerald-700' :
                                                emp.rate >= 60 ? 'bg-amber-100 text-amber-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>
                                                {emp.rate}%
                                            </span>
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