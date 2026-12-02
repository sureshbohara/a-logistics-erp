
import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';

import {
    JOB_COST_CATEGORIES,
    SOURCE_MODULE_OPTIONS,
} from '@/constants/options';

const STATUS_OPTIONS = [
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'posted', label: 'Posted' },
    { value: 'cancelled', label: 'Cancelled' },
];

const getInitialData = (job, currencies) => ({
    cost_category: '',
    source_module: 'manual',
    description: '',
    amount: '',
    currency_id: job?.currency_id ?? currencies[0]?.id ?? '',
    exchange_rate: 1,
    transaction_date: new Date().toISOString().split('T')[0],
    status: 'pending',
});

export default function CostModal({
    isOpen,
    onClose,
    job,
    currencies = [],
    cost = null,
}) {
    const isEdit = Boolean(cost);

    const [formData, setFormData] = useState(
        () => getInitialData(job, currencies)
    );

    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    // Load existing data for edit
    useEffect(() => {
        if (!isOpen) return;

        if (cost) {
            setFormData({
                cost_category: cost.cost_category ?? '',
                source_module: cost.source_module ?? 'manual',
                description: cost.description ?? '',
                amount: cost.amount ?? '',
                currency_id:
                    cost.currency_id ??
                    job?.currency_id ??
                    currencies[0]?.id ??
                    '',
                exchange_rate: cost.exchange_rate ?? 1,
                transaction_date: cost.transaction_date
                    ? String(cost.transaction_date).split('T')[0]
                    : '',
                status: cost.status ?? 'pending',
            });
        } else {
            setFormData(getInitialData(job, currencies));
        }

        setErrors({});
    }, [isOpen, cost, job, currencies]);

    // Handle input changes
    const handleChange = (name, value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    // Calculate base amount
    const baseAmount =
        Number(formData.amount || 0) *
        Number(formData.exchange_rate || 0);

    // Submit
    const handleSubmit = (e) => {
        e.preventDefault();

        if (processing) return;

        setProcessing(true);
        setErrors({});

        const url = isEdit
            ? route('jobs.costs.update', [job.id, cost.id])
            : route('jobs.costs.store', job.id);

        const options = {
            preserveScroll: true,

            onSuccess: () => {
                onClose();
            },

            onError: (err) => {
                setErrors(err);
            },

            onFinish: () => {
                setProcessing(false);
            },
        };

        if (isEdit) {
            router.put(url, formData, options);
        } else {
            router.post(url, formData, options);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? 'Edit Cost' : 'Add Cost'}
            size="lg"
        >
            <form onSubmit={handleSubmit} className="space-y-4">

                {/* Category and Source */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <FormInput
                        label="Cost Category"
                        name="cost_category"
                        type="select"
                        value={formData.cost_category}
                        onChange={(v) =>
                            handleChange('cost_category', v)
                        }
                        error={errors.cost_category}
                        options={JOB_COST_CATEGORIES}
                        required
                    />

                    <FormInput
                        label="Source Module"
                        name="source_module"
                        type="select"
                        value={formData.source_module}
                        onChange={(v) =>
                            handleChange('source_module', v)
                        }
                        error={errors.source_module}
                        options={SOURCE_MODULE_OPTIONS}
                        required
                    />

                </div>

                {/* Description */}
                <FormInput
                    label="Description"
                    name="description"
                    type="textarea"
                    rows={3}
                    value={formData.description}
                    onChange={(v) =>
                        handleChange('description', v)
                    }
                    error={errors.description}
                    required
                />

                {/* Amount Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    <FormInput
                        label="Amount"
                        name="amount"
                        type="number"
                        value={formData.amount}
                        onChange={(v) =>
                            handleChange('amount', v)
                        }
                        error={errors.amount}
                        required
                    />

                    <FormInput
                        label="Currency"
                        name="currency_id"
                        type="select"
                        value={formData.currency_id}
                        onChange={(v) =>
                            handleChange('currency_id', v)
                        }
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
                        onChange={(v) =>
                            handleChange('exchange_rate', v)
                        }
                        error={errors.exchange_rate}
                    />

                </div>

                {/* Base Amount */}
                <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20">

                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Calculated Base Amount
                    </p>

                    <p className="text-lg font-semibold text-blue-700 dark:text-blue-400">
                        {job?.currency?.code ?? ''}
                        {' '}
                        {baseAmount.toFixed(2)}
                    </p>

                </div>

                {/* Date and Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <FormInput
                        label="Transaction Date"
                        name="transaction_date"
                        type="date"
                        value={formData.transaction_date}
                        onChange={(v) =>
                            handleChange('transaction_date', v)
                        }
                        error={errors.transaction_date}
                        required
                    />

                    <FormInput
                        label="Status"
                        name="status"
                        type="select"
                        value={formData.status}
                        onChange={(v) =>
                            handleChange('status', v)
                        }
                        error={errors.status}
                        options={STATUS_OPTIONS}
                        required
                    />

                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">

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
                        disabled={processing}
                    >
                        <Save className="w-4 h-4 mr-1.5" />

                        {processing
                            ? 'Saving...'
                            : isEdit
                                ? 'Update Cost'
                                : 'Add Cost'}
                    </Button>

                </div>

            </form>
        </Modal>
    );
}
