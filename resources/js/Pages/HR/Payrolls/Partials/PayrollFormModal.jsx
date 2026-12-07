
import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';

import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

import { Save, Calendar } from 'lucide-react';

const MONTHS = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' },
];

const getInitialFormData = () => {
    const today = new Date();

    const paymentDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        28
    );

    const formattedDate = [
        paymentDate.getFullYear(),
        String(paymentDate.getMonth() + 1).padStart(2, '0'),
        String(paymentDate.getDate()).padStart(2, '0'),
    ].join('-');

    return {
        branch_id: '',
        month: today.getMonth() + 1,
        year: today.getFullYear(),
        payment_date: formattedDate,
        remarks: '',
    };
};

export default function PayrollFormModal({
    isOpen,
    onClose,
    branches = [],
}) {
    const [formData, setFormData] = useState(getInitialFormData);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        setFormData(getInitialFormData());
        setErrors({});
        setProcessing(false);
    }, [isOpen]);

    const handleChange = (name, value) => {
        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: undefined,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        setProcessing(true);
        setErrors({});

        router.post(
            route('hr.payrolls.store'),
            formData,
            {
                preserveScroll: true,

                onSuccess: () => {
                    setProcessing(false);
                    onClose();
                },

                onError: (err) => {
                    setErrors(err);
                    setProcessing(false);
                },

                onFinish: () => {
                    setProcessing(false);
                },
            }
        );
    };

    const branchOptions = (branches ?? []).map((branch) => ({
        value: branch.value ?? branch.id,
        label: branch.label ?? branch.branch_name,
    }));

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="New Payroll Run"
            size="lg"
        >

            <form
                onSubmit={handleSubmit}
                className="space-y-4"
            >

           
                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">

                    <div className="flex items-start gap-2">

                        <Calendar className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />

                        <p className="text-xs text-blue-700 dark:text-blue-300">
                            Active employees ko payroll auto-generate huncha.
                        </p>

                    </div>

                </div>

    
                <FormInput
                    label="Branch (Optional)"
                    name="branch_id"
                    type="select"
                    value={formData.branch_id}
                    onChange={(value) =>
                        handleChange('branch_id', value)
                    }
                    error={errors.branch_id}
                    options={branchOptions}
                    placeholder="All branches"
                />

           
                <div className="grid grid-cols-2 gap-4">

                    <FormInput
                        label="Month"
                        name="month"
                        type="select"
                        value={formData.month}
                        onChange={(value) =>
                            handleChange('month', value)
                        }
                        error={errors.month}
                        options={MONTHS}
                        required
                    />

                    <FormInput
                        label="Year"
                        name="year"
                        type="number"
                        value={formData.year}
                        onChange={(value) =>
                            handleChange('year', value)
                        }
                        error={errors.year}
                        required
                        min="2000"
                        max="2100"
                    />

                </div>

           
                <FormInput
                    label="Payment Date"
                    name="payment_date"
                    type="date"
                    value={formData.payment_date}
                    onChange={(value) =>
                        handleChange('payment_date', value)
                    }
                    error={errors.payment_date}
                    required
                />


                <FormInput
                    label="Remarks"
                    name="remarks"
                    type="textarea"
                    rows={2}
                    value={formData.remarks}
                    onChange={(value) =>
                        handleChange('remarks', value)
                    }
                    error={errors.remarks}
                    placeholder="Optional notes..."
                />

 
                <div className="flex justify-end gap-2">

                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                        disabled={processing}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="primary"
                        isLoading={processing}
                        disabled={processing}
                    >
                        <Save className="w-4 h-4 mr-1.5" />

                        {processing
                            ? 'Creating...'
                            : 'Create Payroll'}
                    </Button>

                </div>

            </form>

        </Modal>
    );
}
