import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft, Banknote, Calendar, User, CheckCircle2, Clock,
} from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDate, formatCurrency } from '@/Utils/date';

const STATUS_STYLES = {
    pending:   'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    paid:      'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    overdue:   'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export default function EmployeeLoanShow({ loan }) {
    

    const handleMarkPaid = (installmentId, installmentNumber) => {
        if (confirm(`Are you sure you want to mark Installment #${installmentNumber} as Paid?`)) {
            router.post(route('hr.employee-loans.installments.mark-paid', installmentId), {}, {
                preserveScroll: true,
           
            });
        }
    };

    return (
        <AppLayout title={`Loan ${loan.loan_number}`}>
            <Head title={`Loan ${loan.loan_number}`} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Loans"
                        subTitle={loan.loan_number}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Loans', href: route('hr.employee-loans.index') },
                        ]}
                    />
                    <Link href={route('hr.employee-loans.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

           
                <div className="card p-6">
                    <div className="flex items-start gap-5 flex-wrap">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white">
                            <Banknote className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold font-mono">{loan.loan_number}</h1>
                            <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600 dark:text-gray-300">
                                <span className="flex items-center gap-1">
                                    <User className="w-4 h-4" />
                                    {loan.employee?.first_name} {loan.employee?.last_name}
                                </span>
                                <span className="flex items-center gap-1 capitalize">
                                    {loan.loan_type}
                                </span>
                            </div>
                        </div>
                    </div>

               
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t">
                        <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                            <p className="text-xs text-blue-700 dark:text-blue-300 uppercase">Principal</p>
                            <p className="text-lg font-bold">{formatCurrency(loan.principal_amount, 'NPR')}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                            <p className="text-xs text-emerald-700 dark:text-emerald-300 uppercase">Paid</p>
                            <p className="text-lg font-bold">{formatCurrency(loan.paid_amount, 'NPR')}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20">
                            <p className="text-xs text-amber-700 dark:text-amber-300 uppercase">Remaining</p>
                            <p className="text-lg font-bold">{formatCurrency(loan.remaining_amount, 'NPR')}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50 dark:bg-slate-800">
                            <p className="text-xs text-gray-700 dark:text-gray-300 uppercase">Installment</p>
                            <p className="text-lg font-bold">{formatCurrency(loan.installment_amount, 'NPR')}</p>
                        </div>
                    </div>
                </div>

             
                <div className="card overflow-hidden">
                    <div className="p-4 border-b">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-blue-600" /> Installments ({loan.installments?.length || 0})
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/40">
                                <tr>
                                    <th className="table-th">#</th>
                                    <th className="table-th">Due Date</th>
                                    <th className="table-th text-right">Amount</th>
                                    <th className="table-th text-right">Paid</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th">Paid At</th>
                                    <th className="table-th text-right">Action</th> 
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {loan.installments?.map((inst) => (
                                    <tr key={inst.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <td className="table-td text-sm font-medium">{inst.installment_number}</td>
                                        <td className="table-td text-sm">{formatDate(inst.due_date)}</td>
                                        <td className="table-td text-right text-sm font-medium">
                                            {formatCurrency(inst.amount, 'NPR')}
                                        </td>
                                        <td className="table-td text-right text-sm text-emerald-600">
                                            {formatCurrency(inst.paid_amount, 'NPR')}
                                        </td>
                                        <td className="table-td">
                                            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[inst.status] || 'bg-gray-100 text-gray-700'}`}>
                                                {inst.status}
                                            </span>
                                        </td>
                                        <td className="table-td text-sm">
                                            {inst.paid_at ? formatDate(inst.paid_at) : '—'}
                                        </td>
                                        
                                      
                                        <td className="table-td text-right">
                                            {inst.status === 'pending' ? (
                                                <button
                                                    onClick={() => handleMarkPaid(inst.id, inst.installment_number)}
                                                    className="inline-flex items-center px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-md hover:bg-emerald-700 transition-colors shadow-sm"
                                                >
                                                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                                                    Mark Paid
                                                </button>
                                            ) : (
                                                <span className="inline-flex items-center text-xs text-gray-400 italic justify-end">
                                                    <CheckCircle2 className="w-3 h-3 mr-1" /> Completed
                                                </span>
                                            )}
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