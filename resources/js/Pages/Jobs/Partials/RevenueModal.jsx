import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';

import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

import { Save } from 'lucide-react';

import { JOB_REVENUE_TYPES } from '@/constants/options';

const STATUS_OPTIONS = [
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'posted', label: 'Posted' },
    { value: 'cancelled', label: 'Cancelled' },
];

const getInitialData = (job, currencies) => ({
    revenue_type: '',
    description: '',
    amount: '',
    currency_id: job?.currency_id ?? currencies[0]?.id ?? '',
    exchange_rate: 1,
    transaction_date: new Date().toISOString().split('T')[0],
    status: 'pending',
});

export default function RevenueModal({
    isOpen,
    onClose,
    job,
    currencies = [],
}) {
    const [formData, setFormData] = useState(
        () => getInitialData(job, currencies)
    );

    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        setFormData(getInitialData(job, currencies));
        setErrors({});
    }, [isOpen, job?.currency_id, currencies]);

    const handleChange = (name, value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const baseAmount =
        Number(formData.amount || 0) *
        Number(formData.exchange_rate || 1);

    const handleSubmit = (e) => {
        e.preventDefault();

        setProcessing(true);
        setErrors({});

        router.post(
            route('jobs.revenues.store', job.id),
            formData,
            {
                preserveScroll: true,

                onSuccess: () => {
                    onClose();
                },

                onError: (errors) => {
                    setErrors(errors);
                },

                onFinish: () => {
                    setProcessing(false);
                },
            }
        );
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Add Revenue"
            size="lg"
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-4"
            >

                <FormInput
                    label="Revenue Type"
                    name="revenue_type"
                    type="select"
                    value={formData.revenue_type}
                    onChange={(v) => handleChange('revenue_type', v)}
                    error={errors.revenue_type}
                    options={JOB_REVENUE_TYPES}
                    required
                />

                <FormInput
                    label="Description"
                    name="description"
                    type="textarea"
                    rows={3}
                    value={formData.description}
                    onChange={(v) => handleChange('description', v)}
                    error={errors.description}
                    required
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    <FormInput
                        label="Amount"
                        name="amount"
                        type="number"
                        value={formData.amount}
                        onChange={(v) => handleChange('amount', v)}
                        error={errors.amount}
                        required
                    />

                    <FormInput
                        label="Currency"
                        name="currency_id"
                        type="select"
                        value={formData.currency_id}
                        onChange={(v) => handleChange('currency_id', v)}
                        error={errors.currency_id}
                        options={currencies.map(c => ({
                            value: c.id,
                            label: `${c.code} - ${c.name}`,
                        }))}
                        required
                    />

                    <FormInput
                        label="Exchange Rate"
                        name="exchange_rate"
                        type="number"
                        value={formData.exchange_rate}
                        onChange={(v) => handleChange('exchange_rate', v)}
                        error={errors.exchange_rate}
                    />

                </div>

                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">

                    <p className="text-xs text-gray-500">
                        Calculated Base Amount
                    </p>

                    <p className="text-lg font-semibold text-blue-700 dark:text-blue-400">
                        {job?.currency?.code ?? ''}
                        {' '}
                        {baseAmount.toFixed(2)}
                    </p>

                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <FormInput
                        label="Transaction Date"
                        name="transaction_date"
                        type="date"
                        value={formData.transaction_date}
                        onChange={(v) => handleChange('transaction_date', v)}
                        error={errors.transaction_date}
                        required
                    />

                    <FormInput
                        label="Status"
                        name="status"
                        type="select"
                        value={formData.status}
                        onChange={(v) => handleChange('status', v)}
                        error={errors.status}
                        options={STATUS_OPTIONS}
                        required
                    />

                </div>

                <div className="flex justify-end gap-2 pt-4">

                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="primary"
                        disabled={processing}
                    >
                        <Save className="w-4 h-4 mr-1.5" />

                        {processing ? 'Saving...' : 'Add Revenue'}
                    </Button>

                </div>

            </form>
        </Modal>
    );
}