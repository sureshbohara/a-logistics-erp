import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Percent } from 'lucide-react';
import { TAX_TYPES } from '@/constants/options';

export default function TaxRateFormModal({ isOpen, onClose, editing, onSuccess }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({ 
        tax_name: '', 
        tax_code: '', 
        tax_type: 'vat', 
        rate: 0, 
        is_compound: false, 
        effective_from: '', 
        effective_to: '', 
        is_active: true 
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({ 
                tax_name: editing.tax_name, 
                tax_code: editing.tax_code, 
                tax_type: editing.tax_type, 
                rate: editing.rate, 
                is_compound: editing.is_compound, 
                effective_from: editing.effective_from, 
                effective_to: editing.effective_to || '', 
                is_active: editing.is_active 
            });
        } else {
            setFormData({ 
                tax_name: '', 
                tax_code: '', 
                tax_type: 'vat', 
                rate: 0, 
                is_compound: false, 
                effective_from: '', 
                effective_to: '', 
                is_active: true 
            });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('master.tax-rates.update', editing.id) : route('master.tax-rates.store');
        router[isEdit ? 'put' : 'post'](url, formData, { 
            preserveScroll: true, 
            onSuccess: () => onSuccess(), 
            onError: (err) => setErrors(err) 
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Tax Rate' : 'Add Tax Rate'} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg mb-2">
                    <Percent className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">Define tax rates applicable to transactions.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Tax Name" name="tax_name" value={formData.tax_name} onChange={(v) => setFormData({ ...formData, tax_name: v })} error={errors.tax_name} required placeholder="e.g., VAT 13%" />
                    <FormInput label="Tax Code" name="tax_code" value={formData.tax_code} onChange={(v) => setFormData({ ...formData, tax_code: v.toUpperCase() })} error={errors.tax_code} required placeholder="e.g., VAT13" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Tax Type" name="tax_type" type="select" value={formData.tax_type} onChange={(v) => setFormData({ ...formData, tax_type: v })} error={errors.tax_type} options={TAX_TYPES} required />
                    <FormInput label="Rate (%)" name="rate" type="number" step="0.01" value={formData.rate} onChange={(v) => setFormData({ ...formData, rate: Number(v) })} error={errors.rate} required placeholder="e.g., 13" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Effective From" name="effective_from" type="date" value={formData.effective_from} onChange={(v) => setFormData({ ...formData, effective_from: v })} error={errors.effective_from} required />
                    <FormInput label="Effective To (Optional)" name="effective_to" type="date" value={formData.effective_to} onChange={(v) => setFormData({ ...formData, effective_to: v })} error={errors.effective_to} />
                </div>

                <div className="space-y-3">
                    <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Is Compound Tax?</span>
                        <input type="checkbox" checked={formData.is_compound} onChange={e => setFormData({ ...formData, is_compound: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                    </label>
                    
                    <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                        <input type="checkbox" checked={formData.is_active} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                    </label>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}