import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft, Wallet, Calendar, CheckCircle2, Play,
    User, TrendingUp, TrendingDown, AlertCircle
} from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatCurrency, formatDate } from '@/Utils/date';

const STATUS_STYLES = {
    draft:      'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    processing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    processed:  'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    paid:       'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled:  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

export default function PayrollShow({ payroll }) {
    const handleProcess = () => {
        if (confirm('Process this payroll? This will calculate all salaries and generate journal entries.')) {
            router.post(route('hr.payrolls.process', payroll.id));
        }
    };

    const handleMarkPaid = () => {
        if (confirm('Mark this payroll as paid? This action cannot be undone.')) {
            router.post(route('hr.payrolls.mark-paid', payroll.id));
        }
    };


    const handleMarkItemPaid = (itemId) => {
        if (confirm('Mark this employee\'s payment as paid?')) {
            router.post(route('hr.payrolls.items.mark-paid', { 
                payroll: payroll.id, 
                item: itemId 
            }));
        }
    };

    const items = payroll.items ?? [];

    return (
        <AppLayout title={`Payroll ${payroll.payroll_number}`}>
            <Head title={`Payroll ${payroll.payroll_number}`} />
            <div className="space-y-4">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Payroll"
                        subTitle={payroll.payroll_number}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Payroll', href: route('hr.payrolls.index') },
                        ]}
                    />
                    <div className="flex gap-2 flex-wrap">
                        <Link href={route('hr.payrolls.index')}>
                            <Button variant="secondary" size="md">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>
                        {payroll.status === 'draft' && (
                            <Button variant="primary" size="md" onClick={handleProcess}>
                                <Play className="w-4 h-4 mr-1.5" /> Process Payroll
                            </Button>
                        )}
                        {payroll.status === 'processed' && (
                            <Button variant="primary" size="md" onClick={handleMarkPaid}>
                                <CheckCircle2 className="w-4 h-4 mr-1.5" /> Mark as Paid
                            </Button>
                        )}
                    </div>
                </div>

                {/* Hero card */}
                <div className="card p-6">
                    <div className="flex items-start gap-5 flex-wrap">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white flex-shrink-0">
                            <Wallet className="w-8 h-8" />
                        </div>
                        <div className="flex-1 min-w-[200px]">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold font-mono">{payroll.payroll_number}</h1>
                                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[payroll.status]}`}>
                                    {payroll.status}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600 dark:text-gray-300">
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    {MONTHS[payroll.month - 1]} {payroll.year}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    Payment: {formatDate(payroll.payment_date)}
                                </span>
                                <span className="flex items-center gap-1">
                                    <User className="w-4 h-4" />
                                    {items.length} employees
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Summary cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
                        <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                            <div className="flex items-center gap-2 mb-1">
                                <TrendingUp className="w-4 h-4 text-blue-600" />
                                <span className="text-xs font-medium text-blue-700 dark:text-blue-300 uppercase">Total Gross</span>
                            </div>
                            <p className="text-xl font-bold text-blue-900 dark:text-blue-100">
                                {formatCurrency(payroll.total_gross, 'NPR')}
                            </p>
                        </div>

                        <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                            <div className="flex items-center gap-2 mb-1">
                                <TrendingDown className="w-4 h-4 text-red-600" />
                                <span className="text-xs font-medium text-red-700 dark:text-red-300 uppercase">Deductions</span>
                            </div>
                            <p className="text-xl font-bold text-red-900 dark:text-red-100">
                                {formatCurrency(payroll.total_deduction, 'NPR')}
                            </p>
                        </div>

                        <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                            <div className="flex items-center gap-2 mb-1">
                                <Wallet className="w-4 h-4 text-emerald-600" />
                                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300 uppercase">Net Pay</span>
                            </div>
                            <p className="text-xl font-bold text-emerald-900 dark:text-emerald-100">
                                {formatCurrency(payroll.total_net, 'NPR')}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Items table */}
                <div className="card overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <User className="w-5 h-5 text-emerald-600" /> Employee Salaries ({items.length})
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-gray-50 dark:bg-slate-900/40">
                                <tr>
                                    <th className="table-th">Employee</th>
                                    <th className="table-th text-right">Basic</th>
                                    <th className="table-th text-right">Earnings</th>
                                    <th className="table-th text-right">Deductions</th>
                                    <th className="table-th text-right">Loan</th>
                                    <th className="table-th text-right">Net</th>
                                    <th className="table-th text-center">Present</th>
                                    <th className="table-th text-center">Overtime</th>
                                    <th className="table-th">Payment</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {items.length > 0 ? items.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td">
                                            <p className="text-sm font-medium">
                                                {item.employee?.first_name} {item.employee?.last_name}
                                            </p>
                                            <p className="text-xs text-gray-500 font-mono">
                                                {item.employee?.employee_code}
                                            </p>
                                        </td>
                                        <td className="table-td text-right text-sm">
                                            {formatCurrency(item.basic_salary, 'NPR')}
                                        </td>
                                        <td className="table-td text-right text-sm text-emerald-600">
                                            {formatCurrency(item.total_earnings, 'NPR')}
                                        </td>
                                        <td className="table-td text-right text-sm text-red-600">
                                            -{formatCurrency(item.total_deductions, 'NPR')}
                                        </td>
                                        <td className="table-td text-right text-sm text-amber-600">
                                            -{formatCurrency(item.loan_deduction, 'NPR')}
                                        </td>
                                        <td className="table-td text-right text-sm font-bold text-emerald-700">
                                            {formatCurrency(item.net_salary, 'NPR')}
                                        </td>
                                        <td className="table-td text-center text-sm">
                                            {item.present_days} / {item.absent_days}
                                        </td>
                                        <td className="table-td text-center text-sm">
                                            {item.overtime_hours > 0 ? (
                                                <span className="text-blue-600 font-medium">
                                                    +{item.overtime_hours}h
                                                </span>
                                            ) : (
                                                <span className="text-gray-400">—</span>
                                            )}
                                        </td>


                                        <td className="table-td text-right">
                                            {item.payment_status === 'pending' ? (
                                                <button
                                                    onClick={() => handleMarkItemPaid(item.id)}
                                                    className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:hover:bg-emerald-900/50 transition-colors border border-emerald-200 dark:border-emerald-800"
                                                    title="Mark this employee as paid"
                                                >
                                                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Mark Paid
                                                </button>
                                            ) : (
                                                <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                                                    Paid
                                                </span>
                                            )}
                                        </td>

                                        
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="9" className="px-4 py-12 text-center text-gray-500">
                                            <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                            <p className="text-sm">No payroll items yet</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Remarks */}
                {payroll.remarks && (
                    <div className="card p-4">
                        <p className="text-xs font-medium text-gray-500 uppercase mb-1">Remarks</p>
                        <p className="text-sm">{payroll.remarks}</p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}