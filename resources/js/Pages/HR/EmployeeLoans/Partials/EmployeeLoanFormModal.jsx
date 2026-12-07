import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Banknote } from 'lucide-react';

export default function EmployeeLoanFormModal({ isOpen, onClose, employees = [] }) {
    const today = new Date().toISOString().split('T')[0];

    const [formData, setFormData] = useState({
        employee_id: '',
        loan_type: 'loan',
        principal_amount: '',
        interest_rate: 0,
        installment_count: 12,
        start_date: today,
        reason: '',
    });
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setFormData({
            employee_id: '',
            loan_type: 'loan',
            principal_amount: '',
            interest_rate: 0,
            installment_count: 12,
            start_date: today,
            reason: '',
        });
        setErrors({});
        setProcessing(false);
    }, [isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        setProcessing(true);

        router.post(route('hr.employee-loans.store'), formData, {
            preserveScroll: true,
            onSuccess: () => { setProcessing(false); onClose(); },
            onError: (err) => { setErrors(err); setProcessing(false); },
        });
    };

    const employeeOptions = (employees ?? []).map(e => ({
        value: e.value ?? e.id,
        label: e.label ?? `${e.first_name} ${e.last_name}`,
    }));

    const monthlyInstallment = (() => {
        const principal = parseFloat(formData.principal_amount) || 0;
        const count = parseInt(formData.installment_count) || 1;
        return (principal / count).toFixed(2);
    })();

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="New Loan" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-start gap-2">
                        <Banknote className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-blue-700 dark:text-blue-300">
                            Loan monthly payroll ma auto-deduct huncha
                        </p>
                    </div>
                </div>
              

              <div className="grid grid-cols-2 gap-4">
                <FormInput
                    label="Employee"
                    name="employee_id"
                    type="select"
                    value={formData.employee_id}
                    onChange={(v) => setFormData({ ...formData, employee_id: v })}
                    error={errors.employee_id}
                    options={employeeOptions}
                    required
                    placeholder="Select employee"
                />

                <FormInput
                    label="Loan Type"
                    name="loan_type"
                    type="select"
                    value={formData.loan_type}
                    onChange={(v) => setFormData({ ...formData, loan_type: v })}
                    error={errors.loan_type}
                    options={[
                        { value: 'loan', label: 'Loan' },
                        { value: 'advance', label: 'Salary Advance' },
                    ]}
                    required
                />
            </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormInput
                        label="Principal Amount"
                        name="principal_amount"
                        type="number"
                        step="0.01"
                        value={formData.principal_amount}
                        onChange={(v) => setFormData({ ...formData, principal_amount: v })}
                        error={errors.principal_amount}
                        required
                        placeholder="e.g., 50000"
                    />
                    <FormInput
                        label="Interest Rate (%)"
                        name="interest_rate"
                        type="number"
                        step="0.01"
                        value={formData.interest_rate}
                        onChange={(v) => setFormData({ ...formData, interest_rate: v })}
                        error={errors.interest_rate}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormInput
                        label="Installments"
                        name="installment_count"
                        type="number"
                        min="1"
                        value={formData.installment_count}
                        onChange={(v) => setFormData({ ...formData, installment_count: v })}
                        error={errors.installment_count}
                        required
                    />
                    <FormInput
                        label="Start Date"
                        name="start_date"
                        type="date"
                        value={formData.start_date}
                        onChange={(v) => setFormData({ ...formData, start_date: v })}
                        error={errors.start_date}
                        required
                    />
                </div>

                {formData.principal_amount && formData.installment_count > 0 && (
                    <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                        <p className="text-sm text-emerald-800 dark:text-emerald-200">
                            <strong>Monthly Installment:</strong> NPR {monthlyInstallment}
                        </p>
                    </div>
                )}

                <FormInput
                    label="Reason"
                    name="reason"
                    type="textarea"
                    rows={2}
                    value={formData.reason}
                    onChange={(v) => setFormData({ ...formData, reason: v })}
                    error={errors.reason}
                    placeholder="Purpose of loan..."
                />

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary" isLoading={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {processing ? 'Creating...' : 'Create Loan'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}