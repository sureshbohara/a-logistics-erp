import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, MapPin } from 'lucide-react';

const ADDRESS_TYPES = [
    { value: 'billing', label: 'Billing' },
    { value: 'shipping', label: 'Shipping' },
    { value: 'pickup', label: 'Pickup' },
    { value: 'delivery', label: 'Delivery' },
];

export default function AddressModal({ isOpen, onClose, customer, address, countries = [] }) {
    const isEdit = !!address;
    const [formData, setFormData] = useState({
        address_type: 'billing', address_line1: '', address_line2: '',
        city: '', province: '', country_id: '', postal_code: '', is_default: false,
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (address) {
            setFormData({
                address_type: address.address_type ?? 'billing',
                address_line1: address.address_line1 ?? '',
                address_line2: address.address_line2 ?? '',
                city: address.city ?? '',
                province: address.province ?? '',
                country_id: address.country_id ?? '',
                postal_code: address.postal_code ?? '',
                is_default: address.is_default ?? false,
            });
        } else {
            setFormData({ address_type: 'billing', address_line1: '', address_line2: '', city: '', province: '', country_id: '', postal_code: '', is_default: false });
        }
        setErrors({});
    }, [address, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? route('crm.customers.addresses.update', [customer.id, address.id])
            : route('crm.customers.addresses.store', customer.id);
        const method = isEdit ? 'put' : 'post';

        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    const handleClose = () => {
        setFormData({ address_type: 'billing', address_line1: '', address_line2: '', city: '', province: '', country_id: '', postal_code: '', is_default: false });
        setErrors({});
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title={isEdit ? 'Edit Address' : 'Add Address'} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <MapPin className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                    <p className="text-sm text-amber-700 dark:text-amber-300">
                        {isEdit ? 'Update address details.' : 'Add a new address for this customer.'}
                    </p>
                </div>

                <FormInput label="Address Type" name="address_type" type="select" value={formData.address_type} onChange={(v) => setFormData({ ...formData, address_type: v })} error={errors.address_type} options={ADDRESS_TYPES} required />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Address Line 1" name="address_line1" value={formData.address_line1} onChange={(v) => setFormData({ ...formData, address_line1: v })} error={errors.address_line1} required placeholder="Street address" />
                <FormInput label="Address Line 2" name="address_line2" value={formData.address_line2} onChange={(v) => setFormData({ ...formData, address_line2: v })} error={errors.address_line2} placeholder="Apt, suite, floor (optional)" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="City" name="city" value={formData.city} onChange={(v) => setFormData({ ...formData, city: v })} error={errors.city} required placeholder="e.g., Kathmandu" />
                    <FormInput label="Province" name="province" value={formData.province} onChange={(v) => setFormData({ ...formData, province: v })} error={errors.province} placeholder="e.g., Bagmati" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Country" name="country_id" type="select" value={formData.country_id} onChange={(v) => setFormData({ ...formData, country_id: v })} error={errors.country_id} options={countries.map(c => ({ value: c.id, label: c.country_name }))} required />
                    <FormInput label="Postal Code" name="postal_code" value={formData.postal_code} onChange={(v) => setFormData({ ...formData, postal_code: v })} error={errors.postal_code} placeholder="e.g., 44600" />
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={formData.is_default} onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })} className="w-4 h-4 rounded text-emerald-600" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Set as default address</span>
                </label>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={handleClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update Address' : 'Add Address'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}