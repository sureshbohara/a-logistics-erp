import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Receipt, Upload, FileText, X } from 'lucide-react';

const REIMBURSEMENT_TYPES = [
    { value: 'travel', label: 'Travel' },
    { value: 'food', label: 'Food' },
    { value: 'fuel', label: 'Fuel' },
    { value: 'medical', label: 'Medical' },
    { value: 'office_supplies', label: 'Office Supplies' },
    { value: 'client_entertainment', label: 'Client Entertainment' },
    { value: 'other', label: 'Other' },
];

export default function ReimbursementFormModal({ isOpen, onClose, employees = [], currencies = [] }) {
    const today = new Date().toISOString().split('T')[0];

    const [formData, setFormData] = useState({
        employee_id: '',
        reimbursement_type: 'travel',
        amount: '',
        currency_id: '',
        exchange_rate: 1,
        expense_date: today,
        description: '',
    });

    const [receiptFile, setReceiptFile] = useState(null);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setFormData({
            employee_id: '',
            reimbursement_type: 'travel',
            amount: '',
            currency_id: currencies[0]?.value ?? currencies[0]?.id ?? '',
            exchange_rate: 1,
            expense_date: today,
            description: '',
        });
        setReceiptFile(null);
        setErrors({});
        setProcessing(false);
    }, [isOpen, currencies]);

    const handleSubmit = (e) => {
        e.preventDefault();
        setProcessing(true);

        const payload = new FormData();
        Object.entries(formData).forEach(([key, value]) => {
            payload.append(key, value ?? '');
        });
        if (receiptFile) payload.append('receipt_file', receiptFile);

        router.post(route('hr.reimbursements.store'), payload, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => { setProcessing(false); onClose(); },
            onError: (err) => { setErrors(err); setProcessing(false); },
        });
    };

    const employeeOptions = (employees ?? []).map(e => ({
        value: e.value ?? e.id,
        label: e.label ?? `${e.first_name} ${e.last_name}`,
    }));

    const currencyOptions = (currencies ?? []).map(c => ({
        value: c.value ?? c.id,
        label: c.label ?? `${c.code} - ${c.name}`,
    }));

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="New Reimbursement" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                    <div className="flex items-start gap-2">
                        <Receipt className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-emerald-700 dark:text-emerald-300">
                            Expense reimbursement claim — approval pachi payroll ma include huncha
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
                    label="Expense Type"
                    name="reimbursement_type"
                    type="select"
                    value={formData.reimbursement_type}
                    onChange={(v) => setFormData({ ...formData, reimbursement_type: v })}
                    error={errors.reimbursement_type}
                    options={REIMBURSEMENT_TYPES}
                    required
                />

             </div>

                <div className="grid grid-cols-3 gap-4">
                    <FormInput
                        label="Amount"
                        name="amount"
                        type="number"
                        step="0.01"
                        value={formData.amount}
                        onChange={(v) => setFormData({ ...formData, amount: v })}
                        error={errors.amount}
                        required
                        placeholder="e.g., 5000"
                    />
                    <FormInput
                        label="Currency"
                        name="currency_id"
                        type="select"
                        value={formData.currency_id}
                        onChange={(v) => setFormData({ ...formData, currency_id: v })}
                        error={errors.currency_id}
                        options={currencyOptions}
                        required
                    />
                    <FormInput
                        label="Exchange Rate"
                        name="exchange_rate"
                        type="number"
                        step="0.000001"
                        value={formData.exchange_rate}
                        onChange={(v) => setFormData({ ...formData, exchange_rate: v })}
                        error={errors.exchange_rate}
                    />
                </div>
              

              <div className="grid grid-cols-2 gap-4">
                <FormInput
                    label="Expense Date"
                    name="expense_date"
                    type="date"
                    value={formData.expense_date}
                    onChange={(v) => setFormData({ ...formData, expense_date: v })}
                    error={errors.expense_date}
                    required
                />

                <FormInput
                    label="Description"
                    name="description"
                    type="text"
                    value={formData.description}
                    onChange={(v) => setFormData({ ...formData, description: v })}
                    error={errors.description}
                    placeholder="Details of expense..."
                />
             </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Receipt (Optional)
                    </label>
                    <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-3 text-center">
                        {receiptFile ? (
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <FileText className="w-6 h-6 text-emerald-600" />
                                    <div className="text-left">
                                        <p className="text-xs font-medium truncate">{receiptFile.name}</p>
                                        <p className="text-[10px] text-gray-500">
                                            {(receiptFile.size / 1024).toFixed(1)} KB
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setReceiptFile(null)}
                                    className="p-1 text-red-500"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <label className="cursor-pointer block py-1">
                                <Upload className="w-6 h-6 mx-auto mb-1 text-gray-400" />
                                <p className="text-xs text-gray-600 dark:text-gray-300">Click to upload receipt</p>
                                <p className="text-[10px] text-gray-400">PDF, JPG, PNG (Max 5MB)</p>
                                <input
                                    type="file"
                                    className="hidden"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                                />
                            </label>
                        )}
                    </div>
                </div>

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary" isLoading={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {processing ? 'Submitting...' : 'Submit'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}