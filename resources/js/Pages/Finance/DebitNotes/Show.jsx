import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import {
    FileText, Pencil, Trash2, Printer,
    Calendar, User as UserIcon, CheckCircle,
} from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/Utils/date';

const STATUS_COLORS = {
    draft:     'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    issued:    'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    applied:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};


export default function DebitNoteShow({ debitNote }) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this debit note?')) {
            router.delete(route('finance.debit-notes.destroy', debitNote.id), {
                preserveScroll: true,
                onSuccess: () => router.visit(route('finance.debit-notes.index')),
            });
        }
    };

    const handleApply = () => {
        if (confirm('Apply this debit note to the linked bill?')) {
            router.post(
                route('finance.debit-notes.apply', debitNote.id),
                {},
                { preserveScroll: true }
            );
        }
    };

    return (
        <AppLayout title={`DN ${debitNote.debit_note_number}`}>
            <Head title={`DN ${debitNote.debit_note_number}`} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Finance"
                        subTitle={`DN ${debitNote.debit_note_number}`}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard') },
                            { label: 'Debit Notes', href: route('finance.debit-notes.index') },
                        ]}
                    />
                    <div className="flex gap-2">
                        <Button
                            variant="secondary"
                            size="md"
                            onClick={() => window.print()}
                        >
                            <Printer className="w-4 h-4 mr-1.5" /> Print
                        </Button>
                        {debitNote.status === 'issued' && (
                            <Button variant="primary" size="md" onClick={handleApply}>
                                <CheckCircle className="w-4 h-4 mr-1.5" /> Apply
                            </Button>
                        )}
                        {debitNote.status === 'draft' && (
                            <Link href={route('finance.debit-notes.edit', debitNote.id)}>
                                <Button variant="primary" size="md">
                                    <Pencil className="w-4 h-4 mr-1.5" /> Edit
                                </Button>
                            </Link>
                        )}
                        {debitNote.status === 'draft' && (
                            <Button variant="danger" size="md" onClick={handleDelete}>
                                <Trash2 className="w-4 h-4 mr-1.5" /> Delete
                            </Button>
                        )}
                    </div>
                </div>

                {/* Header Card */}
                <div className="card p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                        <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white flex-shrink-0">
                                <FileText className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">
                                        {debitNote.debit_note_number}
                                    </h1>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[debitNote.status]}`}>
                                        {debitNote.status}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                    <span className="flex items-center gap-1.5">
                                        <UserIcon className="w-4 h-4 text-gray-400" />
                                        {debitNote.supplier?.company_name || debitNote.supplier?.supplier_code}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Calendar className="w-4 h-4 text-gray-400" />
                                        Date: {formatDisplayDate(debitNote.debit_note_date)}
                                    </span>
                                    {debitNote.bill && (
                                        <span className="flex items-center gap-1.5">
                                            <FileText className="w-4 h-4 text-gray-400" />
                                            Bill: <span className="font-mono">{debitNote.bill.bill_number}</span>
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Amount</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white">
                                {debitNote.currency?.code} {formatNumber(debitNote.total_amount, 2)}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                                Balance:{' '}
                                <span className="font-semibold text-amber-600">
                                    {formatNumber(debitNote.balance_amount, 2)}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Amount Breakdown</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Subtotal</span>
                                    <span className="font-medium">{formatNumber(debitNote.subtotal, 2)}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Tax</span>
                                    <span className="font-medium">{formatNumber(debitNote.tax_amount, 2)}</span>
                                </div>
                                <div className="flex justify-between py-3 bg-emerald-50 dark:bg-emerald-900/20 px-4 rounded-lg">
                                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">Total Amount</span>
                                    <span className="font-bold text-emerald-700 dark:text-emerald-400 text-lg">
                                        {formatNumber(debitNote.total_amount, 2)}
                                    </span>
                                </div>
                                <div className="flex justify-between py-2">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Applied Amount</span>
                                    <span className="font-medium text-blue-600">
                                        {formatNumber(debitNote.applied_amount, 2)}
                                    </span>
                                </div>
                                <div className="flex justify-between py-2">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Balance</span>
                                    <span className="font-bold text-amber-600">
                                        {formatNumber(debitNote.balance_amount, 2)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {debitNote.reason && (
                            <div className="card p-6">
                                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Reason</h3>
                                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">
                                    {debitNote.reason}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="space-y-6">
                        <div className="card p-6">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">Details</h3>
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Branch</dt>
                                    <dd className="font-medium">{debitNote.branch?.branch_name || '—'}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Currency</dt>
                                    <dd className="font-medium">
                                        {debitNote.currency?.code} (Rate: {debitNote.exchange_rate})
                                    </dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Created</dt>
                                    <dd className="font-medium">
                                        {formatDisplayDate(debitNote.created_at)}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}