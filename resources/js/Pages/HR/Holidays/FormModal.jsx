import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Calendar } from 'lucide-react';

const HOLIDAY_TYPES = [{ value: 'public', label: 'Public Holiday' }, { value: 'festival', label: 'Festival' }, { value: 'company', label: 'Company Holiday' }, { value: 'weekly', label: 'Weekly Off' }];

export default function HolidayFormModal({ isOpen, onClose, editing, onSuccess }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({ holiday_name: '', holiday_date: '', holiday_type: 'public', is_paid: true, is_recurring: false, description: '' });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) setFormData({ holiday_name: editing.holiday_name, holiday_date: editing.holiday_date ? String(editing.holiday_date).substring(0, 10) : '', holiday_type: editing.holiday_type, is_paid: editing.is_paid, is_recurring: editing.is_recurring, description: editing.description || '' });
        else setFormData({ holiday_name: '', holiday_date: '', holiday_type: 'public', is_paid: true, is_recurring: false, description: '' });
        setErrors({});
    }, [editing, isOpen]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? 'put' : 'post';
        const url = isEdit ? route('hr.holidays.update', editing.id) : route('hr.holidays.store');
        router[method](url, formData, { preserveScroll: true, onSuccess: () => onSuccess(), onError: (err) => setErrors(err) });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Holiday' : 'Add Holiday'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg mb-2">
                    <Calendar className="w-5 h-5 text-blue-600" /><p className="text-sm text-blue-700 dark:text-blue-300">Add company or public holidays.</p>
                </div>
                <FormInput label="Holiday Name" name="holiday_name" value={formData.holiday_name} onChange={v => setFormData({...formData, holiday_name: v})} error={errors.holiday_name} required placeholder="e.g., Dashain" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Date" name="holiday_date" type="date" value={formData.holiday_date} onChange={v => setFormData({...formData, holiday_date: v})} error={errors.holiday_date} required />
                    <FormInput label="Type" name="holiday_type" type="select" value={formData.holiday_type} onChange={v => setFormData({...formData, holiday_type: v})} error={errors.holiday_type} options={HOLIDAY_TYPES} required />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800">
                        <input type="checkbox" checked={formData.is_paid} onChange={e => setFormData({...formData, is_paid: e.target.checked})} className="w-4 h-4 rounded text-emerald-600" /> <span className="text-sm font-medium">Is Paid?</span>
                    </label>
                    <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800">
                        <input type="checkbox" checked={formData.is_recurring} onChange={e => setFormData({...formData, is_recurring: e.target.checked})} className="w-4 h-4 rounded text-emerald-600" /> <span className="text-sm font-medium">Recurring Yearly?</span>
                    </label>
                </div>
                <FormInput label="Description" name="description" type="textarea" rows={2} value={formData.description} onChange={v => setFormData({...formData, description: v})} error={errors.description} placeholder="Optional details..." />
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}</Button>
                </div>
            </form>
        </Modal>
    );
}