import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, CreditCard } from 'lucide-react';
import AppLayout from '@/Components/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import BankTransactionFormModal from './FormModal';

export default function BankTransactionsIndex({ transactions, bankAccounts = [] }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = transactions?.data ?? (Array.isArray(transactions) ? transactions : []);
    const filtered = list.filter(t => t.transaction_number?.toLowerCase().includes(search.toLowerCase()) || t.narration?.toLowerCase().includes(search.toLowerCase()));

    const handleCreate = () => { setEditing(null); setIsModalOpen(true); };
    const handleEdit = (t) => { setEditing(t); setIsModalOpen(true); };
    const handleClose = () => { setIsModalOpen(false); setEditing(null); };
    const handleSuccess = () => { setIsModalOpen(false); setEditing(null); };
    const handleDelete = (id, number) => { if (confirm(`Delete transaction "${number}"?`)) router.delete(route('finance.bank-transactions.destroy', id), { preserveScroll: true }); };
    const handleReconcile = (id) => { if (confirm('Mark this transaction as reconciled?')) router.post(route('finance.bank-transactions.reconcile', id), {}, { preserveScroll: true }); };

    const TYPE_COLORS = { deposit: 'text-emerald-600', withdrawal: 'text-red-600', transfer_in: 'text-blue-600', transfer_out: 'text-orange-600', interest: 'text-purple-600', charge: 'text-gray-600', adjustment: 'text-amber-600' };

    return (
        <AppLayout title="Bank Transactions">
            <Head title="Bank Transactions" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Finance" subTitle="Bank Transactions" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard') }, { label: 'Bank Transactions', href: route('finance.bank-transactions.index') }]} />
                    <Button variant="primary" size="md" onClick={handleCreate}><Plus className="w-4 h-4 mr-1.5" /> Add Transaction</Button>
                </div>

                <div className="card p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by number or narration..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Date</th>
                                    <th className="table-th">Account</th>
                                    <th className="table-th">Type</th>
                                    <th className="table-th">Narration</th>
                                    <th className="table-th text-right">Amount</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {filtered.length > 0 ? filtered.map((t) => (
                                    <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/40">
                                        <td className="table-td text-sm">{t.transaction_date}</td>
                                        <td className="table-td text-sm">{t.bank_account?.account_name}</td>
                                        <td className="table-td text-sm capitalize font-medium" style={{ color: TYPE_COLORS[t.transaction_type] || '#6b7280' }}>{t.transaction_type.replace('_', ' ')}</td>
                                        <td className="table-td text-sm">{t.narration || '—'}</td>
                                        <td className={`table-td text-right font-medium ${['withdrawal', 'transfer_out', 'charge'].includes(t.transaction_type) ? 'text-red-600' : 'text-emerald-600'}`}>
                                            {['withdrawal', 'transfer_out', 'charge'].includes(t.transaction_type) ? '-' : '+'} {Number(t.amount).toLocaleString()}
                                        </td>
                                        <td className="table-td"><span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium capitalize ${t.reconciliation_status === 'reconciled' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{t.reconciliation_status}</span></td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end gap-2">
                                                {t.reconciliation_status === 'pending' && <button onClick={() => handleReconcile(t.id)} className="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded border border-blue-200">Reconcile</button>}
                                                <button onClick={() => handleEdit(t)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-200"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                                                <button onClick={() => handleDelete(t.id, t.transaction_number)} className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : <tr><td colSpan="7" className="px-4 py-12 text-center text-gray-500">No transactions found</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>

                <BankTransactionFormModal isOpen={isModalOpen} onClose={handleClose} editing={editing} onSuccess={handleSuccess} bankAccounts={bankAccounts} />
            </div>
        </AppLayout>
    );
}