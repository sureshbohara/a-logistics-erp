import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, DollarSign } from 'lucide-react';

export default function CurrencyFormModal({ isOpen, onClose, editing, onSuccess }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({ code: '', name: '', symbol: '', decimal_places: 2, is_active: true });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({ code: editing.code, name: editing.name, symbol: editing.symbol, decimal_places: editing.decimal_places, is_active: editing.is_active });
        } else {
            setFormData({ code: '', name: '', symbol: '', decimal_places: 2, is_active: true });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('organization.currencies.update', editing.id) : route('organization.currencies.store');
        router[isEdit ? 'put' : 'post'](url, formData, {
            preserveScroll: true, onSuccess: () => onSuccess(), onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Currency' : 'Add Currency'} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg mb-2">
                    <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">Add a new currency for transactions. Code must be 3 letters (e.g., USD, NPR).</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Currency Name" name="name" value={formData.name} onChange={(v) => setFormData({ ...formData, name: v })} error={errors.name} required placeholder="e.g., US Dollar" />
                    <FormInput label="Currency Code" name="code" value={formData.code} onChange={(v) => setFormData({ ...formData, code: v.toUpperCase() })} error={errors.code} required placeholder="e.g., USD" maxLength={3} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Symbol" name="symbol" value={formData.symbol} onChange={(v) => setFormData({ ...formData, symbol: v })} error={errors.symbol} required placeholder="e.g., $ or Rs." />
                    <FormInput label="Decimal Places" name="decimal_places" type="number" value={formData.decimal_places} onChange={(v) => setFormData({ ...formData, decimal_places: Number(v) })} error={errors.decimal_places} required />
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