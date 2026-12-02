import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, CalendarDays } from 'lucide-react';

export default function LeaveTypeFormModal({ isOpen, onClose, editing, onSuccess }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({ leave_code: '', leave_name: '', annual_quota: 0, is_paid: true, requires_approval: true, is_carry_forward: false, max_carry_forward_days: 0, is_active: true, description: '' });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) setFormData({ leave_code: editing.leave_code, leave_name: editing.leave_name, annual_quota: editing.annual_quota, is_paid: editing.is_paid, requires_approval: editing.requires_approval, is_carry_forward: editing.is_carry_forward, max_carry_forward_days: editing.max_carry_forward_days, is_active: editing.is_active, description: editing.description || '' });
        else setFormData({ leave_code: '', leave_name: '', annual_quota: 0, is_paid: true, requires_approval: true, is_carry_forward: false, max_carry_forward_days: 0, is_active: true, description: '' });
        setErrors({});
    }, [editing, isOpen]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? 'put' : 'post';
        const url = isEdit ? route('hr.leave-types.update', editing.id) : route('hr.leave-types.store');
        router[method](url, formData, { preserveScroll: true, onSuccess: () => onSuccess(), onError: (err) => setErrors(err) });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Leave Type' : 'Add Leave Type'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg mb-2">
                    <CalendarDays className="w-5 h-5 text-blue-600" /><p className="text-sm text-blue-700 dark:text-blue-300">Define leave policies and quotas.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Leave Code" name="leave_code" value={formData.leave_code} onChange={v => setFormData({...formData, leave_code: v.toUpperCase()})} error={errors.leave_code} required placeholder="e.g., SL, AL" />
                    <FormInput label="Leave Name" name="leave_name" value={formData.leave_name} onChange={v => setFormData({...formData, leave_name: v})} error={errors.leave_name} required placeholder="e.g., Sick Leave" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Annual Quota (Days)" name="annual_quota" type="number" value={formData.annual_quota} onChange={v => setFormData({...formData, annual_quota: Number(v)})} error={errors.annual_quota} required />
                    <FormInput label="Max Carry Forward Days" name="max_carry_forward_days" type="number" value={formData.max_carry_forward_days} onChange={v => setFormData({...formData, max_carry_forward_days: Number(v)})} error={errors.max_carry_forward_days} required />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800">
                        <input type="checkbox" checked={formData.is_paid} onChange={e => setFormData({...formData, is_paid: e.target.checked})} className="w-4 h-4 rounded text-emerald-600" /> <span className="text-sm font-medium">Is Paid?</span>
                    </label>
                    <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800">
                        <input type="checkbox" checked={formData.requires_approval} onChange={e => setFormData({...formData, requires_approval: e.target.checked})} className="w-4 h-4 rounded text-emerald-600" /> <span className="text-sm font-medium">Requires Approval?</span>
                    </label>
                    <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800">
                        <input type="checkbox" checked={formData.is_carry_forward} onChange={e => setFormData({...formData, is_carry_forward: e.target.checked})} className="w-4 h-4 rounded text-emerald-600" /> <span className="text-sm font-medium">Allow Carry Forward?</span>
                    </label>
                </div>
                <FormInput label="Description" name="description" type="textarea" rows={2} value={formData.description} onChange={v => setFormData({...formData, description: v})} error={errors.description} placeholder="Rules or conditions..." />
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}</Button>
                </div>
            </form>
        </Modal>
    );
}