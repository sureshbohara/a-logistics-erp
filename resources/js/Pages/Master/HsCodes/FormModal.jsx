import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, FileText } from 'lucide-react';

export default function HsCodeFormModal({ isOpen, onClose, editing, onSuccess, countries = [] }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({ hs_code: '', description: '', country_id: '', unit: '', customs_duty_rate: 0, excise_rate: 0, vat_rate: 13, other_rate: 0, is_active: true });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({ hs_code: editing.hs_code, description: editing.description, country_id: editing.country_id || '', unit: editing.unit || '', customs_duty_rate: editing.customs_duty_rate, excise_rate: editing.excise_rate, vat_rate: editing.vat_rate, other_rate: editing.other_rate, is_active: editing.is_active });
        } else {
            setFormData({ hs_code: '', description: '', country_id: '', unit: '', customs_duty_rate: 0, excise_rate: 0, vat_rate: 13, other_rate: 0, is_active: true });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('master.hs-codes.update', editing.id) : route('master.hs-codes.store');
        router[isEdit ? 'put' : 'post'](url, formData, { preserveScroll: true, onSuccess: () => onSuccess(), onError: (err) => setErrors(err) });
    };

    const countryOptions = countries.map(c => ({ value: c.id, label: c.country_name }));

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit HS Code' : 'Add HS Code'} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg mb-2">
                    <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <p className="text-sm text-indigo-700 dark:text-indigo-300">Harmonized System codes for customs and taxation.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="HS Code" name="hs_code" value={formData.hs_code} onChange={(v) => setFormData({ ...formData, hs_code: v })} error={errors.hs_code} required placeholder="e.g., 8703.23" />
                    <FormInput label="Country" name="country_id" type="select" value={formData.country_id} onChange={(v) => setFormData({ ...formData, country_id: v })} error={errors.country_id} options={countryOptions} />
                </div>
                <FormInput label="Description" name="description" type="textarea" rows={2} value={formData.description} onChange={(v) => setFormData({ ...formData, description: v })} error={errors.description} required placeholder="e.g., Motor cars for transport of persons" />
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <FormInput label="Unit" name="unit" value={formData.unit} onChange={(v) => setFormData({ ...formData, unit: v })} error={errors.unit} placeholder="e.g., Pcs" />
                    <FormInput label="Customs (%)" name="customs_duty_rate" type="number" step="0.01" value={formData.customs_duty_rate} onChange={(v) => setFormData({ ...formData, customs_duty_rate: Number(v) })} error={errors.customs_duty_rate} />
                    <FormInput label="Excise (%)" name="excise_rate" type="number" step="0.01" value={formData.excise_rate} onChange={(v) => setFormData({ ...formData, excise_rate: Number(v) })} error={errors.excise_rate} />
                    <FormInput label="VAT (%)" name="vat_rate" type="number" step="0.01" value={formData.vat_rate} onChange={(v) => setFormData({ ...formData, vat_rate: Number(v) })} error={errors.vat_rate} />
                </div>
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