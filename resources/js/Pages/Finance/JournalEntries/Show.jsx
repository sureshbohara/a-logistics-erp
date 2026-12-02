import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import {
    FileText,
    Pencil,
    Printer,
    Calendar,
    User as UserIcon,
} from 'lucide-react';
import { formatDisplayDate, formatNumber } from '@/utils/date';

const getUserDisplayName = (user) => {
    if (!user || typeof user !== 'object') return '—';
    if (user.username) return user.username;
    if (user.email) return user.email;
    if (user.name) return user.name;
    if (user.first_name || user.last_name) {
        return `${user.first_name || ''} ${user.last_name || ''}`.trim();
    }
    return 'System';
};

const STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    posted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    reversed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    cancelled: 'bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300',
};

export default function JournalEntryShow({
    journalEntry,
    postedByUser,
}) {
    const postedByName = getUserDisplayName(postedByUser);

    const isBalanced =
        Math.abs(
            Number(journalEntry.total_debit) -
            Number(journalEntry.total_credit)
        ) < 0.01;

    return (
        <AppLayout title={`JE ${journalEntry.entry_number}`}>
            <Head title={`JE ${journalEntry.entry_number}`} />

            <div className="space-y-4">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb
                        title="Finance"
                        subTitle={`JE ${journalEntry.entry_number}`}
                        breadcrumbItems={[
                            {
                                label: 'Dashboard',
                                href: route('dashboard'),
                            },
                            {
                                label: 'Journal Entries',
                                href: route('finance.journal-entries.index'),
                            },
                        ]}
                    />

                    <div className="flex gap-2">

                        <Button
                            variant="secondary"
                            size="md"
                            onClick={() => window.print()}
                        >
                            <Printer className="w-4 h-4 mr-1.5" />
                            Print
                        </Button>

                        {journalEntry.status === 'draft' && (
                            <Link
                                href={route(
                                    'finance.journal-entries.edit',
                                    journalEntry.id
                                )}
                            >
                                <Button variant="primary" size="md">
                                    <Pencil className="w-4 h-4 mr-1.5" />
                                    Edit
                                </Button>
                            </Link>
                        )}

                    </div>
                </div>

                {/* Journal Entry Information */}
                <div className="card p-6">

                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">

                        <div className="flex items-start gap-4">

                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white flex-shrink-0">
                                <FileText className="w-7 h-7" />
                            </div>

                            <div>

                                <div className="flex items-center gap-3 flex-wrap">

                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">
                                        {journalEntry.entry_number}
                                    </h1>

                                    <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                                            STATUS_COLORS[journalEntry.status] ||
                                            STATUS_COLORS.draft
                                        }`}
                                    >
                                        {journalEntry.status}
                                    </span>

                                </div>

                                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">

                                    {/* Date */}
                                    <span className="flex items-center gap-1.5">
                                        <Calendar className="w-4 h-4 text-gray-400" />
                                        Date: {formatDisplayDate(journalEntry.entry_date)}
                                    </span>

                                    {/* Posted By */}
                                    <span className="flex items-center gap-1.5">
                                        <UserIcon className="w-4 h-4 text-gray-400" />

                                        Posted By:

                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {postedByName}
                                        </span>
                                    </span>

                                </div>
                            </div>
                        </div>

                        {/* Currency */}
                        <div className="text-right">

                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Currency
                            </p>

                            <p className="text-xl font-bold text-gray-900 dark:text-white">
                                {journalEntry.currency?.code || '—'}
                                {' '}
                                (Rate: {journalEntry.exchange_rate ?? '—'})
                            </p>

                        </div>

                    </div>
                </div>

                {/* Journal Lines and Entry Details */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Journal Lines */}
                    <div className="lg:col-span-2 space-y-6">

                        <div className="card p-6">

                            <h3 className="text-lg font-semibold mb-4">
                                Journal Lines
                            </h3>

                            <div className="overflow-x-auto">

                                <table className="w-full">

                                    <thead className="bg-gray-50 dark:bg-slate-700/40">
                                        <tr>
                                            <th className="table-th text-left">
                                                Account
                                            </th>

                                            <th className="table-th text-left">
                                                Description
                                            </th>

                                            <th className="table-th text-right">
                                                Debit
                                            </th>

                                            <th className="table-th text-right">
                                                Credit
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">

                                        {journalEntry.lines?.map((line, i) => (
                                            <tr key={line.id || i}>

                                                <td className="table-td font-medium">
                                                    {line.account?.account_code}
                                                    {' - '}
                                                    {line.account?.account_name}
                                                </td>

                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                    {line.description || '—'}
                                                </td>

                                                <td className="table-td text-right">
                                                    {Number(line.debit) > 0
                                                        ? formatNumber(line.debit, 2)
                                                        : '—'}
                                                </td>

                                                <td className="table-td text-right">
                                                    {Number(line.credit) > 0
                                                        ? formatNumber(line.credit, 2)
                                                        : '—'}
                                                </td>

                                            </tr>
                                        ))}

                                    </tbody>

                                    <tfoot className="bg-gray-50 dark:bg-slate-700/40 font-semibold">
                                        <tr>

                                            <td
                                                colSpan="2"
                                                className="table-td text-right text-lg"
                                            >
                                                Totals:
                                            </td>

                                            <td
                                                className={`table-td text-right text-lg ${
                                                    isBalanced
                                                        ? 'text-emerald-600'
                                                        : 'text-red-600'
                                                }`}
                                            >
                                                {formatNumber(journalEntry.total_debit, 2)}
                                            </td>

                                            <td
                                                className={`table-td text-right text-lg ${
                                                    isBalanced
                                                        ? 'text-emerald-600'
                                                        : 'text-red-600'
                                                }`}
                                            >
                                                {formatNumber(journalEntry.total_credit, 2)}
                                            </td>

                                        </tr>
                                    </tfoot>

                                </table>

                            </div>

                            {!isBalanced && (
                                <p className="text-sm text-red-600 mt-2 text-center font-semibold">
                                    ⚠️ Warning: Debit and Credit totals do not match!
                                </p>
                            )}

                        </div>

                    </div>

                    {/* Entry Details */}
                    <div className="space-y-6">

                        <div className="card p-6">

                            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">
                                Entry Details
                            </h3>

                            <dl className="space-y-3 text-sm">

                                <div className="flex justify-between">
                                    <dt className="text-gray-500">
                                        Branch
                                    </dt>

                                    <dd className="font-medium">
                                        {journalEntry.branch?.branch_name || '—'}
                                    </dd>
                                </div>

                                <div className="flex justify-between">
                                    <dt className="text-gray-500">
                                        Period
                                    </dt>

                                    <dd className="font-medium">
                                        {journalEntry.accountingPeriod?.period_name || '—'}
                                    </dd>
                                </div>

                                <div className="pt-3 border-t border-gray-200 dark:border-slate-700">

                                    <dt className="text-gray-500 mb-1">
                                        Description
                                    </dt>

                                    <dd className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">
                                        {journalEntry.description || '—'}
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