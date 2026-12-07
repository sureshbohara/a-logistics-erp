import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Receipt, User, Calendar, CheckCircle2, XCircle, Wallet } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDate, formatCurrency } from '@/Utils/date';

const STATUS_STYLES = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    approved: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
};

export default function ReimbursementsShow({ reimbursement }) {
    const handleApprove = () => {
        if (confirm('Approve this reimbursement?')) {
            router.post(route('hr.reimbursements.approve', reimbursement.id));
        }
    };

    const handleReject = () => {
        if (confirm('Reject this reimbursement?')) {
            router.post(route('hr.reimbursements.reject', reimbursement.id));
        }
    };

    return (
        <AppLayout title={`Reimbursement ${reimbursement.reimbursement_number}`}>
            <Head title={`Reimbursement ${reimbursement.reimbursement_number}`} />
            <div className="space-y-3">
             
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="HR"
                        subTitle="Reimbursements"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Reimbursements', href: route('hr.reimbursements.index') },
                        ]}
                    />
                    <div className="flex gap-2 flex-wrap">
                        <Link href={route('hr.reimbursements.index')}>
                            <Button variant="secondary" size="md">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>
                        {reimbursement.status === 'pending' && (
                            <>
                                <Button variant="primary" size="md" onClick={handleApprove}>
                                    <CheckCircle2 className="w-4 h-4 mr-1.5" /> Approve
                                </Button>
                                <Button variant="danger" size="md" onClick={handleReject}>
                                    <XCircle className="w-4 h-4 mr-1.5" /> Reject
                                </Button>
                            </>
                        )}
                    </div>
                </div>

               
                <div className="card p-6">
                    <div className="flex items-start gap-5 flex-wrap">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white flex-shrink-0">
                            <Receipt className="w-8 h-8" />
                        </div>
                        <div className="flex-1 min-w-[200px]">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold font-mono">{reimbursement.reimbursement_number}</h1>
                                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[reimbursement.status]}`}>
                                    {reimbursement.status}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600 dark:text-gray-300">
                                <span className="flex items-center gap-1">
                                    <User className="w-4 h-4" />
                                    {reimbursement.employee?.first_name} {reimbursement.employee?.last_name} ({reimbursement.employee?.employee_code})
                                </span>
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    Expense Date: {formatDate(reimbursement.expense_date)}
                                </span>
                                <span className="flex items-center gap-1 capitalize">
                                    Type: {reimbursement.reimbursement_type?.replace('_', ' ')}
                                </span>
                            </div>
                        </div>
                    </div>

             
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
                        <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                            <div className="flex items-center gap-2 mb-1">
                                <Wallet className="w-4 h-4 text-blue-600" />
                                <span className="text-xs font-medium text-blue-700 dark:text-blue-300 uppercase">Amount</span>
                            </div>
                            <p className="text-xl font-bold text-blue-900 dark:text-blue-100">
                                {formatCurrency(reimbursement.amount, reimbursement.currency?.code || 'NPR')}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                                Base: {formatCurrency(reimbursement.base_amount, 'NPR')} 
                            </p>
                        </div>
                    </div>
                </div>

           
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="card p-4">
                        <h3 className="text-sm font-medium text-gray-500 uppercase mb-2">Description</h3>
                        <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                            {reimbursement.description || 'No description provided.'}
                        </p>
                    </div>

                    <div className="card p-4">
                        <h3 className="text-sm font-medium text-gray-500 uppercase mb-2">Approval Details</h3>
                        {reimbursement.approved_by ? (
                            <div className="text-sm space-y-1">
                                <p><span className="font-medium">Approved By:</span> {reimbursement.approvedBy?.name || 'Unknown'}</p>
                                <p><span className="font-medium">Approved At:</span> {formatDate(reimbursement.approved_at)}</p>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">Not yet approved.</p>
                        )}
                    </div>
                </div>

             
                {reimbursement.receipt_file_key && (
                    <div className="card p-4">
                        <h3 className="text-sm font-medium text-gray-500 uppercase mb-2">Receipt Attachment</h3>
                        <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700">
                            <Receipt className="w-5 h-5 text-emerald-600" />
                            <span className="text-sm font-medium">{reimbursement.receipt_file_key}</span>
                            <a 
                                href={`/storage/${reimbursement.receipt_file_key}`} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="ml-auto text-xs text-blue-600 hover:underline"
                            >
                                View / Download
                            </a>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}