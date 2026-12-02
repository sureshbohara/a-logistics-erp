import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Info } from 'lucide-react';
import { CONTAINER_TYPES, CONTAINER_STATUS_OPTIONS } from '@/constants/options';

const emptyForm = {
    container_number: '',
    container_type: '20GP',
    seal_number: '',
    size: '20ft',
    tare_weight: '',
    gross_weight: '',
    max_payload: '',
    status: 'empty',
    remarks: '',
};

export default function ContainerModal({ isOpen, onClose, shipment }) {
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData(emptyForm);
            setErrors({});
        }
    }, [isOpen]);

    const handleTypeChange = (v) => {
        const type = CONTAINER_TYPES.find(t => t.value === v);
        setFormData(prev => ({
            ...prev,
            container_type: v,
            size: type?.size ?? prev.size,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post(route('shipment.containers.store', shipment.id), formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Container" size="md">
            <form onSubmit={handleSubmit} className="space-y-4">

                <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-700 dark:text-blue-300">
                        Container Number ISO 6346 format मा हुनुपर्छ (4 अक्षर + 7 अंक, जस्तै <span className="font-mono font-semibold">MSCU1234567</span>)।
                        Type छान्दा Size आफैं भरिन्छ।
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Container Number"
                        name="container_number"
                        value={formData.container_number}
                        onChange={(v) => setFormData({ ...formData, container_number: v.toUpperCase() })}
                        error={errors.container_number}
                        required
                        placeholder="e.g., MSCU1234567"
                    />
                    <FormInput
                        label="Container Type"
                        name="container_type"
                        type="select"
                        value={formData.container_type}
                        onChange={handleTypeChange}
                        error={errors.container_type}
                        options={CONTAINER_TYPES}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Seal Number"
                        name="seal_number"
                        value={formData.seal_number}
                        onChange={(v) => setFormData({ ...formData, seal_number: v.toUpperCase() })}
                        error={errors.seal_number}
                        placeholder="e.g., SL-99887766"
                    />
                    <FormInput
                        label="Size"
                        name="size"
                        value={formData.size}
                        onChange={(v) => setFormData({ ...formData, size: v })}
                        error={errors.size}
                        placeholder="e.g., 20ft, 40ft"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput
                        label="Tare Weight (kg)"
                        name="tare_weight"
                        type="number"
                        step="0.001"
                        value={formData.tare_weight}
                        onChange={(v) => setFormData({ ...formData, tare_weight: v })}
                        error={errors.tare_weight}
                        placeholder="e.g., 2200"
                    />
                    <FormInput
                        label="Gross Weight (kg)"
                        name="gross_weight"
                        type="number"
                        step="0.001"
                        value={formData.gross_weight}
                        onChange={(v) => setFormData({ ...formData, gross_weight: v })}
                        error={errors.gross_weight}
                        placeholder="e.g., 24000"
                    />
                    <FormInput
                        label="Max Payload (kg)"
                        name="max_payload"
                        type="number"
                        step="0.001"
                        value={formData.max_payload}
                        onChange={(v) => setFormData({ ...formData, max_payload: v })}
                        error={errors.max_payload}
                        placeholder="e.g., 28200"
                    />
                </div>
             

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                    label="Status"
                    name="status"
                    type="select"
                    value={formData.status}
                    onChange={(v) => setFormData({ ...formData, status: v })}
                    error={errors.status}
                    options={CONTAINER_STATUS_OPTIONS}
                    required
                />

                <FormInput
                    label="Remarks"
                    name="remarks"
                    type="text"
                    value={formData.remarks}
                    onChange={(v) => setFormData({ ...formData, remarks: v })}
                    error={errors.remarks}
                    placeholder="e.g., Damaged door, needs inspection..."
                />
             </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> Add Container
                    </Button>
                </div>
            </form>
        </Modal>
    );
}