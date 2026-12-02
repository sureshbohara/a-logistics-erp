import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, MapPin } from 'lucide-react';
import { LOCATION_TYPES } from '@/constants/options';

export default function LocationFormModal({ isOpen, onClose, editing, onSuccess, countries = [] }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({ location_name: '', location_code: '', country_id: '', location_type: 'city', city: '', is_active: true });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({ location_name: editing.location_name, location_code: editing.location_code, country_id: editing.country_id || '', location_type: editing.location_type, city: editing.city || '', is_active: editing.is_active });
        } else {
            setFormData({ location_name: '', location_code: '', country_id: '', location_type: 'city', city: '', is_active: true });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('master.locations.update', editing.id) : route('master.locations.store');
        router[isEdit ? 'put' : 'post'](url, formData, { preserveScroll: true, onSuccess: () => onSuccess(), onError: (err) => setErrors(err) });
    };

    const countryOptions = countries.map(c => ({ value: c.id, label: c.country_name }));

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Location' : 'Add Location'} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg mb-2">
                    <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">Define ports, cities, or warehouses for operations.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Location Name" name="location_name" value={formData.location_name} onChange={(v) => setFormData({ ...formData, location_name: v })} error={errors.location_name} required placeholder="e.g., Tribhuvan Intl. Airport" />
                    <FormInput label="Location Code" name="location_code" value={formData.location_code} onChange={(v) => setFormData({ ...formData, location_code: v.toUpperCase() })} error={errors.location_code} required placeholder="e.g., TIA" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Country" name="country_id" type="select" value={formData.country_id} onChange={(v) => setFormData({ ...formData, country_id: v })} error={errors.country_id} options={countryOptions} required />
                    <FormInput label="Location Type" name="location_type" type="select" value={formData.location_type} onChange={(v) => setFormData({ ...formData, location_type: v })} error={errors.location_type} options={LOCATION_TYPES} required />
                </div>
                <FormInput label="City" name="city" value={formData.city} onChange={(v) => setFormData({ ...formData, city: v })} error={errors.city} placeholder="e.g., Kathmandu" />
                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                    <input type="checkbox" checked={formData.is_active} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                </label>
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}</Button>
                </div>
            </form>
        </Modal>
    );
}