import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Package } from 'lucide-react';
import { SERVICE_TYPES } from '@/constants/options';

export default function ServiceModal({ isOpen, onClose, supplier, service, countries = [] }) {
    const isEdit = !!service;
    const [formData, setFormData] = useState({
        service_type: '', description: '', country_id: '', is_active: true,
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (service) {
            setFormData({
                service_type: service.service_type ?? '',
                description: service.description ?? '',
                country_id: service.country_id ?? '',
                is_active: service.is_active ?? true,
            });
        } else {
            setFormData({ service_type: '', description: '', country_id: '', is_active: true });
        }
        setErrors({});
    }, [service, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? route('crm.suppliers.services.update', [supplier.id, service.id])
            : route('crm.suppliers.services.store', supplier.id);
        const method = isEdit ? 'put' : 'post';
        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Service' : 'Add Service'} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Package className="w-5 h-5 text-emerald-600" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">
                        {isEdit ? 'Update service details.' : 'Add a service offered by this supplier.'}
                    </p>
                </div>

                <FormInput label="Service Type" name="service_type" type="select" value={formData.service_type} onChange={(v) => setFormData({ ...formData, service_type: v })} error={errors.service_type} options={SERVICE_TYPES} required />
                <FormInput label="Description" name="description" type="textarea" rows={3} value={formData.description} onChange={(v) => setFormData({ ...formData, description: v })} error={errors.description} placeholder="Details about this service..." />
                <FormInput label="Country" name="country_id" type="select" value={formData.country_id} onChange={(v) => setFormData({ ...formData, country_id: v })} error={errors.country_id} options={countries.map(c => ({ value: c.id, label: c.country_name }))} />

                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} className="w-4 h-4 rounded text-emerald-600" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
                </label>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Add'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}