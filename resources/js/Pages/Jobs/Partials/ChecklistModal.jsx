import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';

const STATUS_OPTIONS = [
    { value: 'pending', label: 'Pending' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'skipped', label: 'Skipped' },
];

export default function ChecklistModal({ isOpen, onClose, job, checklist, departments = [] }) {
    const isEdit = !!checklist;
    const [formData, setFormData] = useState({
        checklist_name: '', department_id: '', is_required: true, status: 'pending', remarks: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (checklist) {
            setFormData({
                checklist_name: checklist.checklist_name ?? '',
                department_id: checklist.department_id ?? '',
                is_required: checklist.is_required ?? true,
                status: checklist.status ?? 'pending',
                remarks: checklist.remarks ?? '',
            });
        } else {
            setFormData({ checklist_name: '', department_id: '', is_required: true, status: 'pending', remarks: '' });
        }
        setErrors({});
    }, [checklist, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? route('jobs.checklists.update', [job.id, checklist.id])
            : route('jobs.checklists.store', job.id);
        const method = isEdit ? 'put' : 'post';
        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Checklist' : 'Add Checklist'} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <FormInput label="Checklist Name" name="checklist_name" value={formData.checklist_name} onChange={(v) => setFormData({ ...formData, checklist_name: v })} error={errors.checklist_name} required />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Department" name="department_id" type="select" value={formData.department_id} onChange={(v) => setFormData({ ...formData, department_id: v })} error={errors.department_id} options={departments.map(d => ({ value: d.id, label: d.department_name }))} required />
                    <FormInput label="Status" name="status" type="select" value={formData.status} onChange={(v) => setFormData({ ...formData, status: v })} error={errors.status} options={STATUS_OPTIONS} required />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={formData.is_required} onChange={(e) => setFormData({ ...formData, is_required: e.target.checked })} className="w-4 h-4 rounded text-emerald-600" />
                    <span className="text-sm">Is Required</span>
                </label>
                <FormInput label="Remarks" name="remarks" type="textarea" rows={2} value={formData.remarks} onChange={(v) => setFormData({ ...formData, remarks: v })} error={errors.remarks} />
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Add'}</Button>
                </div>
            </form>
        </Modal>
    );
}