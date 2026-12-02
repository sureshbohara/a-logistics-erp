import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Hash } from 'lucide-react';
import { CHARGE_TYPES } from '@/constants/options';

export default function ChargeCodeFormModal({ isOpen, onClose, editing, onSuccess, departments = [], currencies = [], taxRates = [] }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({ charge_name: '', charge_code: '', charge_type: 'both', department_id: '', currency_id: '', tax_id: '', default_price: 0, is_active: true });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({ charge_name: editing.charge_name, charge_code: editing.charge_code, charge_type: editing.charge_type, department_id: editing.department_id || '', currency_id: editing.currency_id || '', tax_id: editing.tax_id || '', default_price: editing.default_price, is_active: editing.is_active });
        } else {
            setFormData({ charge_name: '', charge_code: '', charge_type: 'both', department_id: '', currency_id: '', tax_id: '', default_price: 0, is_active: true });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('master.charge-codes.update', editing.id) : route('master.charge-codes.store');
        router[isEdit ? 'put' : 'post'](url, formData, { preserveScroll: true, onSuccess: () => onSuccess(), onError: (err) => setErrors(err) });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Charge Code' : 'Add Charge Code'} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg mb-2">
                    <Hash className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <p className="text-sm text-purple-700 dark:text-purple-300">Define standard charges for services or costs.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Charge Name" name="charge_name" value={formData.charge_name} onChange={(v) => setFormData({ ...formData, charge_name: v })} error={errors.charge_name} required placeholder="e.g., Customs Clearance" />
                    <FormInput label="Charge Code" name="charge_code" value={formData.charge_code} onChange={(v) => setFormData({ ...formData, charge_code: v.toUpperCase() })} error={errors.charge_code} required placeholder="e.g., CUS-CLR" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Charge Type" name="charge_type" type="select" value={formData.charge_type} onChange={(v) => setFormData({ ...formData, charge_type: v })} error={errors.charge_type} options={CHARGE_TYPES} required />
                    <FormInput label="Department" name="department_id" type="select" value={formData.department_id} onChange={(v) => setFormData({ ...formData, department_id: v })} error={errors.department_id} options={departments.map(d => ({ value: d.id, label: d.department_name }))} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput label="Currency" name="currency_id" type="select" value={formData.currency_id} onChange={(v) => setFormData({ ...formData, currency_id: v })} error={errors.currency_id} options={currencies.map(c => ({ value: c.id, label: c.code }))} />
                    <FormInput label="Tax Rate" name="tax_id" type="select" value={formData.tax_id} onChange={(v) => setFormData({ ...formData, tax_id: v })} error={errors.tax_id} options={taxRates.map(t => ({ value: t.id, label: `${t.tax_name} (${t.rate}%)` }))} />
                    <FormInput label="Default Price" name="default_price" type="number" step="0.01" value={formData.default_price} onChange={(v) => setFormData({ ...formData, default_price: Number(v) })} error={errors.default_price} />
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