import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { Landmark, ArrowLeft, Pencil, Wallet, CreditCard } from 'lucide-react';

const TX_STATUS = {
    pending:    'bg-amber-100 text-amber-700',
    reconciled: 'bg-emerald-100 text-emerald-700',
    disputed:   'bg-red-100 text-red-700',
};

export default function BankAccountShow({ bankAccount, transactions }) {
    const txList = transactions?.data ?? [];

    return (
        <AppLayout title="Bank Account Details">
            <Head title={bankAccount.account_name} />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle={bankAccount.account_name} breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard') },
                        { label: 'Bank Accounts', href: route('finance.bank-accounts.index') },
                    ]} />
                    <div className="flex gap-2">
                        <Link href={route('finance.bank-accounts.index')}>
                            <Button variant="secondary" size="md">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>
                        <Link href={route('finance.bank-accounts.edit', bankAccount.id)}>
                            <Button variant="primary" size="md">
                                <Pencil className="w-4 h-4 mr-1.5" /> Edit
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white flex-shrink-0">
                            <Landmark className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold">{bankAccount.account_name}</h1>
                            <p className="text-sm text-gray-500 font-mono">{bankAccount.account_number}</p>
                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600 dark:text-gray-300">
                                <span>{bankAccount.bank?.bank_name}</span>
                                <span>{bankAccount.branch?.branch_name}</span>
                                <span className="font-mono">{bankAccount.currency?.code}</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-gray-500">Current Balance</p>
                            <p className="text-2xl font-bold text-emerald-600">
                                {bankAccount.currency?.symbol} {Number(bankAccount.current_balance || 0).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-blue-600" /> Transactions ({txList.length})
                        </h3>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px]">
                            <thead className="bg-gray-50 dark:bg-slate-700/40">
                                <tr>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Type</th>
                                    <th className="table-th">Reference</th>
                                    <th className="table-th text-right">Amount</th>
                                    <th className="table-th text-right">Balance</th>
                                    <th className="table-th">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {txList.length > 0 ? txList.map((tx) => (
                                    <tr key={tx.id}>
                                        <td className="table-td text-sm">{tx.transaction_date}</td>
                                        <td className="table-td text-sm capitalize">{tx.transaction_type.replace(/_/g, ' ')}</td>
                                        <td className="table-td text-sm">{tx.narration || '—'}</td>
                                        <td className="table-td text-right font-medium">{Number(tx.amount).toLocaleString()}</td>
                                        <td className="table-td text-right">{Number(tx.balance_after).toLocaleString()}</td>
                                        <td className="table-td">
                                            <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${TX_STATUS[tx.reconciliation_status]}`}>
                                                {tx.reconciliation_status}
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="6" className="px-4 py-12 text-center text-gray-500">No transactions yet</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}