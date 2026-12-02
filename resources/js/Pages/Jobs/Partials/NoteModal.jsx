import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';

const NOTE_TYPES = [
    { value: 'internal', label: 'Internal' },
    { value: 'customer', label: 'Customer' },
    { value: 'ops',      label: 'Operations' },
    { value: 'finance',  label: 'Finance' },
];

export default function NoteModal({ isOpen, onClose, job, employees = [] }) {
    const [formData, setFormData] = useState({
        employee_id: '', note_type: 'internal', note: '', is_internal: true, is_pinned: false,
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData({ employee_id: employees[0]?.id ?? '', note_type: 'internal', note: '', is_internal: true, is_pinned: false });
            setErrors({});
        }
    }, [isOpen, employees]);

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post(route('jobs.notes.store', job.id), formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Note" size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Employee" name="employee_id" type="select" value={formData.employee_id} onChange={(v) => setFormData({ ...formData, employee_id: v })} error={errors.employee_id} options={employees.map(e => ({ value: e.id, label: `${e.first_name} ${e.last_name}` }))} required />
                    <FormInput label="Note Type" name="note_type" type="select" value={formData.note_type} onChange={(v) => setFormData({ ...formData, note_type: v })} error={errors.note_type} options={NOTE_TYPES} required />
                </div>
                <FormInput label="Note" name="note" type="textarea" rows={4} value={formData.note} onChange={(v) => setFormData({ ...formData, note: v })} error={errors.note} required />
                <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={formData.is_internal} onChange={(e) => setFormData({ ...formData, is_internal: e.target.checked })} className="w-4 h-4 rounded text-emerald-600" />
                        <span className="text-sm">Internal</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={formData.is_pinned} onChange={(e) => setFormData({ ...formData, is_pinned: e.target.checked })} className="w-4 h-4 rounded text-emerald-600" />
                        <span className="text-sm">Pin to top</span>
                    </label>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> Add Note</Button>
                </div>
            </form>
        </Modal>
    );
}