
import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';

const STATUS_OPTIONS = [
    { value: 'pending', label: 'Pending' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
];

const getInitialFormData = (currencies, service = null) => ({
    charge_code_id: service?.charge_code_id ?? '',
    service_name: service?.service_name ?? '',
    service_code: service?.service_code ?? '',
    department_id: service?.department_id ?? '',
    estimated_cost: service?.estimated_cost ?? 0,
    actual_cost: service?.actual_cost ?? 0,
    selling_price: service?.selling_price ?? 0,
    currency_id: service?.currency_id ?? currencies[0]?.id ?? '',
    status: service?.status ?? 'pending',
    remarks: service?.remarks ?? '',
});

export default function ServiceModal({
    isOpen,
    onClose,
    job,
    service,
    departments = [],
    chargeCodes = [],
    currencies = [],
}) {
    const isEdit = !!service;

    const [formData, setFormData] = useState(
        () => getInitialFormData(currencies)
    );

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData(getInitialFormData(currencies, service));
            setErrors({});
        }
    }, [service, isOpen, currencies]);

    const handleChange = (name, value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleChargeCodeChange = (chargeCodeId) => {
        const charge = chargeCodes.find(
            c => c.id === chargeCodeId
        );

        setFormData(prev => ({
            ...prev,
            charge_code_id: chargeCodeId,
            service_name: charge?.charge_name || prev.service_name,
            service_code: charge?.charge_code || prev.service_code,
            selling_price: charge?.default_price ?? prev.selling_price,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const url = isEdit
            ? route('jobs.services.update', [job.id, service.id])
            : route('jobs.services.store', job.id);

        const method = isEdit ? 'put' : 'post';

        router[method](url, formData, {
            preserveScroll: true,

            onSuccess: () => {
                onClose();
            },

            onError: (errors) => {
                setErrors(errors);
            },
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? 'Edit Service' : 'Add Service'}
            size="lg"
        >
            <form onSubmit={handleSubmit} className="space-y-4">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <FormInput
                        label="Charge Code"
                        name="charge_code_id"
                        type="select"
                        value={formData.charge_code_id}
                        onChange={handleChargeCodeChange}
                        error={errors.charge_code_id}
                        options={chargeCodes.map(c => ({
                            value: c.id,
                            label: `${c.charge_code} - ${c.charge_name}`,
                        }))}
                    />

                    <FormInput
                        label="Status"
                        name="status"
                        type="select"
                        value={formData.status}
                        onChange={v => handleChange('status', v)}
                        error={errors.status}
                        options={STATUS_OPTIONS}
                        required
                    />

                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <FormInput
                        label="Service Name"
                        name="service_name"
                        value={formData.service_name}
                        onChange={v => handleChange('service_name', v)}
                        error={errors.service_name}
                        required
                    />

                    <FormInput
                        label="Service Code"
                        name="service_code"
                        value={formData.service_code}
                        onChange={v => handleChange('service_code', v)}
                        error={errors.service_code}
                        required
                    />

                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <FormInput
                        label="Department"
                        name="department_id"
                        type="select"
                        value={formData.department_id}
                        onChange={v => handleChange('department_id', v)}
                        error={errors.department_id}
                        options={departments.map(d => ({
                            value: d.id,
                            label: d.department_name,
                        }))}
                        required
                    />

                    <FormInput
                        label="Currency"
                        name="currency_id"
                        type="select"
                        value={formData.currency_id}
                        onChange={v => handleChange('currency_id', v)}
                        error={errors.currency_id}
                        options={currencies.map(c => ({
                            value: c.id,
                            label: `${c.code} - ${c.name}`,
                        }))}
                        required
                    />

                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    <FormInput
                        label="Est. Cost"
                        name="estimated_cost"
                        type="number"
                        value={formData.estimated_cost}
                        onChange={v => handleChange('estimated_cost', v)}
                        error={errors.estimated_cost}
                    />

                    <FormInput
                        label="Actual Cost"
                        name="actual_cost"
                        type="number"
                        value={formData.actual_cost}
                        onChange={v => handleChange('actual_cost', v)}
                        error={errors.actual_cost}
                    />

                    <FormInput
                        label="Selling Price"
                        name="selling_price"
                        type="number"
                        value={formData.selling_price}
                        onChange={v => handleChange('selling_price', v)}
                        error={errors.selling_price}
                    />

                </div>

                <FormInput
                    label="Remarks"
                    name="remarks"
                    type="textarea"
                    rows={2}
                    value={formData.remarks}
                    onChange={v => handleChange('remarks', v)}
                    error={errors.remarks}
                />

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">

                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>

                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" />
                        {isEdit ? 'Update' : 'Add'}
                    </Button>

                </div>

            </form>
        </Modal>
    );
}
