import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, CreditCard } from 'lucide-react';
import { formatDate } from '@/Utils/date';  

export default function BankTransactionFormModal({ isOpen, onClose, editing, onSuccess, bankAccounts = [] }) {
    const isEdit = !!editing;
    const today = new Date().toISOString().split('T')[0];

    const [formData, setFormData] = useState({
        bank_account_id: '',
        transaction_number: '',
        transaction_date: today,
        transaction_type: 'deposit',
        amount: '',
        reference_type: '',
        reference_id: '',
        payment_method: 'bank',
        cheque_number: '',
        cheque_date: '',
        narration: '',
        reconciliation_status: 'pending',
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({
                bank_account_id: editing.bank_account_id,
                transaction_number: editing.transaction_number,
                transaction_date: editing.transaction_date ? formatDate(editing.transaction_date) : today,
                transaction_type: editing.transaction_type,
                amount: editing.amount,
                reference_type: editing.reference_type || '',
                reference_id: editing.reference_id || '',
                payment_method: editing.payment_method || 'bank',
                cheque_number: editing.cheque_number || '',
                cheque_date: editing.cheque_date ? formatDate(editing.cheque_date) : '',
                narration: editing.narration || '',
                reconciliation_status: editing.reconciliation_status,
            });
        } else {
            setFormData({
                bank_account_id: bankAccounts[0]?.id || '',
                transaction_number: '',
                transaction_date: today,
                transaction_type: 'deposit',
                amount: '',
                reference_type: '',
                reference_id: '',
                payment_method: 'bank',
                cheque_number: '',
                cheque_date: '',
                narration: '',
                reconciliation_status: 'pending',
            });
        }
        setErrors({});
    }, [editing, isOpen, bankAccounts]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? route('finance.bank-transactions.update', editing.id)
            : route('finance.bank-transactions.store');
        router[isEdit ? 'put' : 'post'](url, formData, {
            preserveScroll: true,
            onSuccess: () => onSuccess(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Transaction' : 'Add Transaction'} size="xl">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">Record bank deposits, withdrawals, or adjustments.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Bank Account "
                        name="bank_account_id"
                        type="select"
                        value={formData.bank_account_id}
                        onChange={(v) => setFormData({ ...formData, bank_account_id: v })}
                        error={errors.bank_account_id}
                        options={bankAccounts.map(a => ({ value: a.id, label: `${a.account_name} (${a.account_number})` }))}
                        required
                    />
                    <FormInput
                        label="Transaction Number"
                        name="transaction_number"
                        value={formData.transaction_number}
                        onChange={(v) => setFormData({ ...formData, transaction_number: v.toUpperCase() })}
                        error={errors.transaction_number}
                        required
                        placeholder="e.g., TXN-001"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput
                        label="Date *"
                        name="transaction_date"
                        type="date"
                        value={formData.transaction_date}
                        onChange={(v) => setFormData({ ...formData, transaction_date: v })}
                        error={errors.transaction_date}
                        required
                    />
                    <FormInput
                        label="Type"
                        name="transaction_type"
                        type="select"
                        value={formData.transaction_type}
                        onChange={(v) => setFormData({ ...formData, transaction_type: v })}
                        error={errors.transaction_type}
                        options={[
                            { value: 'deposit', label: 'Deposit' },
                            { value: 'withdrawal', label: 'Withdrawal' },
                            { value: 'transfer_in', label: 'Transfer In' },
                            { value: 'transfer_out', label: 'Transfer Out' },
                            { value: 'interest', label: 'Interest' },
                            { value: 'charge', label: 'Bank Charge' },
                            { value: 'adjustment', label: 'Adjustment' },
                        ]}
                        required
                    />
                    <FormInput
                        label="Amount"
                        name="amount"
                        type="number"
                        step="0.01"
                        value={formData.amount}
                        onChange={(v) => setFormData({ ...formData, amount: v })}
                        error={errors.amount}
                        required
                        placeholder="0.00"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Payment Method"
                        name="payment_method"
                        type="select"
                        value={formData.payment_method}
                        onChange={(v) => setFormData({ ...formData, payment_method: v })}
                        error={errors.payment_method}
                        options={[
                            { value: 'bank', label: 'Bank Transfer' },
                            { value: 'cheque', label: 'Cheque' },
                            { value: 'cash', label: 'Cash' },
                            { value: 'online', label: 'Online' },
                        ]}
                    />
                    <FormInput
                        label="Narration"
                        name="narration"
                        value={formData.narration}
                        onChange={(v) => setFormData({ ...formData, narration: v })}
                        error={errors.narration}
                        placeholder="Brief description"
                    />
                </div>

                {formData.payment_method === 'cheque' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput
                            label="Cheque Number"
                            name="cheque_number"
                            value={formData.cheque_number}
                            onChange={(v) => setFormData({ ...formData, cheque_number: v })}
                            error={errors.cheque_number}
                            placeholder="e.g., CHQ-123"
                        />
                        <FormInput
                            label="Cheque Date"
                            name="cheque_date"
                            type="date"
                            value={formData.cheque_date}
                            onChange={(v) => setFormData({ ...formData, cheque_date: v })}
                            error={errors.cheque_date}
                        />
                    </div>
                )}

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}