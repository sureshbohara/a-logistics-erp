import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Clock } from 'lucide-react';

export default function PaymentTermFormModal({ isOpen, onClose, editing, onSuccess }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({ term_name: '', term_code: '', due_days: 30, discount_percentage: 0, discount_days: 0, is_active: true });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({ term_name: editing.term_name, term_code: editing.term_code, due_days: editing.due_days, discount_percentage: editing.discount_percentage, discount_days: editing.discount_days || 0, is_active: editing.is_active });
        } else {
            setFormData({ term_name: '', term_code: '', due_days: 30, discount_percentage: 0, discount_days: 0, is_active: true });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('master.payment-terms.update', editing.id) : route('master.payment-terms.store');
        router[isEdit ? 'put' : 'post'](url, formData, { preserveScroll: true, onSuccess: () => onSuccess(), onError: (err) => setErrors(err) });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Payment Term' : 'Add Payment Term'} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg mb-2">
                    <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <p className="text-sm text-amber-700 dark:text-amber-300">Set standard payment deadlines and early payment discounts.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Term Name" name="term_name" value={formData.term_name} onChange={(v) => setFormData({ ...formData, term_name: v })} error={errors.term_name} required placeholder="e.g., Net 30" />
                    <FormInput label="Term Code" name="term_code" value={formData.term_code} onChange={(v) => setFormData({ ...formData, term_code: v.toUpperCase() })} error={errors.term_code} required placeholder="e.g., N30" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Due Days" name="due_days" type="number" value={formData.due_days} onChange={(v) => setFormData({ ...formData, due_days: Number(v) })} error={errors.due_days} required />
                    <FormInput label="Discount (%)" name="discount_percentage" type="number" step="0.01" value={formData.discount_percentage} onChange={(v) => setFormData({ ...formData, discount_percentage: Number(v) })} error={errors.discount_percentage} />
                </div>
                <FormInput label="Discount Days (Optional)" name="discount_days" type="number" value={formData.discount_days} onChange={(v) => setFormData({ ...formData, discount_days: Number(v) })} error={errors.discount_days} placeholder="e.g., 10" />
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