import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';

export default function BankDetailFormModal({
    isOpen,
    onClose,
    editing,
    employees = [],
    banks = [],
    bankAccounts = [],
}) {
    const isEdit = !!editing;

    const [formData, setFormData] = useState({
        employee_id: '',
        bank_account_id: '',
        account_name: '',
        account_number: '',
        bank_id: '',
        branch_name: '',
        ifsc_code: '',
        is_primary: true,
        is_active: true,
    });
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        if (editing) {
            setFormData({
                employee_id: editing.employee_id ?? '',
                bank_account_id: editing.bank_account_id ?? '',
                account_name: editing.account_name ?? '',
                account_number: editing.account_number ?? '',
                bank_id: editing.bank_id ?? '',
                branch_name: editing.branch_name ?? '',
                ifsc_code: editing.ifsc_code ?? '',
                is_primary: editing.is_primary ?? true,
                is_active: editing.is_active ?? true,
            });
        } else {
            setFormData({
                employee_id: '',
                bank_account_id: '',
                account_name: '',
                account_number: '',
                bank_id: '',
                branch_name: '',
                ifsc_code: '',
                is_primary: true,
                is_active: true,
            });
        }

        setErrors({});
        setProcessing(false);
    }, [isOpen, editing]);

    const handleSubmit = (e) => {
        e.preventDefault();
        setProcessing(true);

        const url = isEdit
            ? route('hr.employee-bank-details.update', editing.id)
            : route('hr.employee-bank-details.store');

        const method = isEdit ? router.put : router.post;

        if (isEdit) {
            router.put(url, formData, {
                preserveScroll: true,
                onSuccess: () => { setProcessing(false); onClose(); },
                onError: (err) => { setErrors(err); setProcessing(false); },
            });
        } else {
            router.post(url, formData, {
                preserveScroll: true,
                onSuccess: () => { setProcessing(false); onClose(); },
                onError: (err) => { setErrors(err); setProcessing(false); },
            });
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Bank Detail' : 'Add Bank Detail'} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <FormInput
                    label="Employee"
                    name="employee_id"
                    type="select"
                    value={formData.employee_id}
                    onChange={(v) => setFormData({ ...formData, employee_id: v })}
                    error={errors.employee_id}
                    options={employees.map((e) => ({
                        value: e.value ?? e.id,
                        label: `${e.first_name} ${e.last_name}`,
                    }))}
                    required
                    placeholder="Select employee"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Account Name"
                        name="account_name"
                        value={formData.account_name}
                        onChange={(v) => setFormData({ ...formData, account_name: v })}
                        error={errors.account_name}
                        required
                        placeholder="Name on account"
                    />
                    <FormInput
                        label="Account Number"
                        name="account_number"
                        value={formData.account_number}
                        onChange={(v) => setFormData({ ...formData, account_number: v })}
                        error={errors.account_number}
                        required
                        placeholder="Bank account number"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Bank"
                        name="bank_id"
                        type="select"
                        value={formData.bank_id}
                        onChange={(v) => setFormData({ ...formData, bank_id: v })}
                        error={errors.bank_id}
                        options={banks.map((b) => ({ value: b.value ?? b.id, label: b.label ?? b.bank_name }))}
                        placeholder="Select bank"
                    />
                    <FormInput
                        label="Branch Name"
                        name="branch_name"
                        value={formData.branch_name}
                        onChange={(v) => setFormData({ ...formData, branch_name: v })}
                        error={errors.branch_name}
                        placeholder="Branch name"
                    />
                </div>

                <FormInput
                    label="IFSC Code"
                    name="ifsc_code"
                    value={formData.ifsc_code}
                    onChange={(v) => setFormData({ ...formData, ifsc_code: v })}
                    error={errors.ifsc_code}
                    placeholder="IFSC or SWIFT code"
                />

                <div className="flex gap-4">
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                            type="checkbox"
                            checked={formData.is_primary}
                            onChange={(e) => setFormData({ ...formData, is_primary: e.target.checked })}
                            className="w-4 h-4 rounded text-emerald-600"
                        />
                        Set as Primary Account
                    </label>
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                            type="checkbox"
                            checked={formData.is_active}
                            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                            className="w-4 h-4 rounded text-emerald-600"
                        />
                        Active
                    </label>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary" isLoading={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {processing ? 'Saving...' : (isEdit ? 'Update' : 'Save')}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}