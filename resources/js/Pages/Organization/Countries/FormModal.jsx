import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Globe } from 'lucide-react';

export default function CountryFormModal({ isOpen, onClose, editing, onSuccess }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({
        country_code: '',
        country_name: '',
        phone_code: '',
        is_active: true,
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({
                country_code: editing.country_code,
                country_name: editing.country_name,
                phone_code: editing.phone_code ?? '',
                is_active: editing.is_active,
            });
        } else {
            setFormData({ country_code: '', country_name: '', phone_code: '', is_active: true });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('organization.countries.update', editing.id) : route('organization.countries.store');
        const method = isEdit ? 'put' : 'post';

        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => onSuccess(),
            onError: (err) => setErrors(err),
        });
    };

    const handleClose = () => {
        setFormData({ country_code: '', country_name: '', phone_code: '', is_active: true });
        setErrors({});
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title={isEdit ? 'Edit Country' : 'Add Country'} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg mb-2">
                    <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">Enter country details. Code must be 2-3 letters (e.g., NP, IN, US).</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Country Name" name="country_name" value={formData.country_name} onChange={(v) => setFormData({ ...formData, country_name: v })} error={errors.country_name} required placeholder="e.g., Nepal" />
                    <FormInput label="Country Code" name="country_code" value={formData.country_code} onChange={(v) => setFormData({ ...formData, country_code: v.toUpperCase() })} error={errors.country_code} required placeholder="e.g., NP" maxLength={3} />
                </div>

                <FormInput label="Phone Code" name="phone_code" value={formData.phone_code} onChange={(v) => setFormData({ ...formData, phone_code: v })} error={errors.phone_code} placeholder="e.g., +977" />

                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                    <input type="checkbox" checked={formData.is_active} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                </label>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={handleClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}</Button>
                </div>
            </form>
        </Modal>
    );
}