import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Calendar } from 'lucide-react';
import { formatDate } from '@/Utils/date';

export default function AccountingPeriodFormModal({ isOpen, onClose, editing, onSuccess }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({ period_name: '', start_date: '', end_date: '', status: 'open' });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({ 
                period_name: editing.period_name, 
                start_date: formatDate(editing.start_date), 
                end_date: formatDate(editing.end_date), 
                status: editing.status 
            });
        } else {
            setFormData({ period_name: '', start_date: '', end_date: '', status: 'open' });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('finance.accounting-periods.update', editing.id) : route('finance.accounting-periods.store');
        router[isEdit ? 'put' : 'post'](url, formData, { preserveScroll: true, onSuccess: () => onSuccess(), onError: (err) => setErrors(err) });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Period' : 'Add Period'} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">Define financial periods for reporting.</p>
                </div>
                <FormInput label="Period Name" name="period_name" value={formData.period_name} onChange={(v) => setFormData({ ...formData, period_name: v })} error={errors.period_name} required placeholder="e.g., Q1 2024" />
                <div className="grid grid-cols-2 gap-4">
                    <FormInput label="Start Date" name="start_date" type="date" value={formData.start_date} onChange={(v) => setFormData({ ...formData, start_date: v })} error={errors.start_date} required />
                    <FormInput label="End Date" name="end_date" type="date" value={formData.end_date} onChange={(v) => setFormData({ ...formData, end_date: v })} error={errors.end_date} required />
                </div>
                <FormInput label="Status" name="status" type="select" value={formData.status} onChange={(v) => setFormData({ ...formData, status: v })} error={errors.status} options={[{ value: 'open', label: 'Open' }, { value: 'closed', label: 'Closed' }, { value: 'locked', label: 'Locked' }]} required />
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}</Button>
                </div>
            </form>
        </Modal>
    );
}