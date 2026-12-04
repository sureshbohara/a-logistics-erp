import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, CheckCircle } from 'lucide-react';
import { formatDate } from '@/Utils/date';

export default function BankReconciliationFormModal({ isOpen, onClose, editing, onSuccess, bankAccounts = [] }) {
    const isEdit = !!editing;
    const today = new Date().toISOString().split('T')[0];

    const [formData, setFormData] = useState({
        bank_account_id: '',
        statement_date: today,
        statement_opening_balance: '',
        statement_closing_balance: '',
        book_closing_balance: '',
        difference: 0,
        status: 'draft',
        notes: '',
    });

    const [errors, setErrors] = useState({});


    useEffect(() => {
        const statementClosing = parseFloat(formData.statement_closing_balance) || 0;
        const bookClosing = parseFloat(formData.book_closing_balance) || 0;
        const difference = statementClosing - bookClosing;
        setFormData(prev => ({ ...prev, difference }));
    }, [formData.statement_closing_balance, formData.book_closing_balance]);

    useEffect(() => {
        if (editing) {
            setFormData({
                bank_account_id: editing.bank_account_id,
                statement_date: editing.statement_date ? formatDate(editing.statement_date) : today,
                statement_opening_balance: editing.statement_opening_balance ?? '',
                statement_closing_balance: editing.statement_closing_balance ?? '',
                book_closing_balance: editing.book_closing_balance ?? '',
                difference: editing.difference ?? 0,
                status: editing.status ?? 'draft',
                notes: editing.notes ?? '',
            });
        } else {
            setFormData({
                bank_account_id: bankAccounts[0]?.id || '',
                statement_date: today,
                statement_opening_balance: '',
                statement_closing_balance: '',
                book_closing_balance: '',
                difference: 0,
                status: 'draft',
                notes: '',
            });
        }
        setErrors({});
    }, [editing, isOpen, bankAccounts]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit 
            ? route('finance.bank-reconciliations.update', editing.id) 
            : route('finance.bank-reconciliations.store');
        router[isEdit ? 'put' : 'post'](url, formData, { 
            preserveScroll: true, 
            onSuccess: () => onSuccess(), 
            onError: (err) => setErrors(err) 
        });
    };

    const differenceColor = formData.difference === 0 
        ? 'text-emerald-600' 
        : formData.difference > 0 
            ? 'text-blue-600' 
            : 'text-red-600';

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Reconciliation' : 'New Reconciliation'} size="xl">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                        Reconcile bank statement with your book records.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Bank Account" 
                        name="bank_account_id" 
                        type="select" 
                        value={formData.bank_account_id} 
                        onChange={(v) => setFormData({ ...formData, bank_account_id: v })} 
                        error={errors.bank_account_id} 
                        options={bankAccounts.map(a => ({ value: a.id, label: `${a.account_name} (${a.account_number})` }))} 
                        required 
                    />
                    <FormInput 
                        label="Statement Date *" 
                        name="statement_date" 
                        type="date" 
                        value={formData.statement_date} 
                        onChange={(v) => setFormData({ ...formData, statement_date: v })} 
                        error={errors.statement_date} 
                        required 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Statement Opening Balance" 
                        name="statement_opening_balance" 
                        type="number" 
                        step="0.01" 
                        value={formData.statement_opening_balance} 
                        onChange={(v) => setFormData({ ...formData, statement_opening_balance: v })} 
                        error={errors.statement_opening_balance} 
                        placeholder="0.00" 
                        required 
                    />
                    <FormInput 
                        label="Statement Closing Balance" 
                        name="statement_closing_balance" 
                        type="number" 
                        step="0.01" 
                        value={formData.statement_closing_balance} 
                        onChange={(v) => setFormData({ ...formData, statement_closing_balance: v })} 
                        error={errors.statement_closing_balance} 
                        placeholder="0.00" 
                        required 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Book Closing Balance" 
                        name="book_closing_balance" 
                        type="number" 
                        step="0.01" 
                        value={formData.book_closing_balance} 
                        onChange={(v) => setFormData({ ...formData, book_closing_balance: v })} 
                        error={errors.book_closing_balance} 
                        placeholder="0.00" 
                        required 
                    />
                    <div>
                        <label className="block mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                            Difference (Auto-calculated)
                        </label>
                        <div className={`h-10 flex items-center justify-end px-3 rounded-lg border ${
                            formData.difference === 0 
                                ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' 
                                : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
                        }`}>
                            <span className={`text-sm font-bold ${differenceColor}`}>
                                {formData.difference > 0 ? '+' : ''}{Number(formData.difference).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                        </div>
                        {formData.difference !== 0 && (
                            <p className="text-xs text-amber-600 mt-1">
                                ⚠️ Statement and book balances do not match
                            </p>
                        )}
                    </div>
                </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <FormInput 
                    label="Status" 
                    name="status" 
                    type="select" 
                    value={formData.status} 
                    onChange={(v) => setFormData({ ...formData, status: v })} 
                    error={errors.status} 
                    options={[
                        { value: 'draft', label: 'Draft' },
                        { value: 'completed', label: 'Completed' },
                        { value: 'reopened', label: 'Reopened' },
                    ]} 
                    required 
                />

                <FormInput 
                    label="Notes" 
                    name="notes" 
                    type="text" 
                    value={formData.notes} 
                    onChange={(v) => setFormData({ ...formData, notes: v })} 
                    error={errors.notes} 
                    placeholder="Optional notes about this reconciliation..." 
                />
              </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> 
                        {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}