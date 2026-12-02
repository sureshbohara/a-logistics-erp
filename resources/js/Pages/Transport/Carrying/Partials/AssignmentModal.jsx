import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';

const ASSIGNMENT_ROLES = [
    { value: 'supervisor', label: 'Supervisor' },
    { value: 'laborer', label: 'Laborer' },
    { value: 'forklift_operator', label: 'Forklift Operator' },
    { value: 'checker', label: 'Checker' },
    { value: 'other', label: 'Other' },
];

const ASSIGNMENT_STATUS = [
    { value: 'assigned', label: 'Assigned' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
];

export default function AssignmentModal({ isOpen, onClose, carryingOperation, employees = [] }) {
    const [formData, setFormData] = useState({
        employee_id: '',
        assignment_role: 'laborer',
        hours_worked: '',
        rate_per_hour: '',
        total_amount: '',
        status: 'assigned',
        remarks: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData({
                employee_id: '',
                assignment_role: 'laborer',
                hours_worked: '',
                rate_per_hour: '',
                total_amount: '',
                status: 'assigned',
                remarks: '',
            });
            setErrors({});
        }
    }, [isOpen]);

    const handleCalcChange = (field, value) => {
        const hours = field === 'hours_worked' ? parseFloat(value) || 0 : parseFloat(formData.hours_worked) || 0;
        const rate = field === 'rate_per_hour' ? parseFloat(value) || 0 : parseFloat(formData.rate_per_hour) || 0;
        
        setFormData(prev => ({
            ...prev,
            [field]: value,
            total_amount: (hours * rate).toFixed(2)
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post(route('transport.carrying.assignments.store', carryingOperation.id), formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Assignment" size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Employee *" name="employee_id" type="select" value={formData.employee_id} onChange={(v) => setFormData({ ...formData, employee_id: v })} error={errors.employee_id} options={employees} required />
                <FormInput label="Role *" name="assignment_role" type="select" value={formData.assignment_role} onChange={(v) => setFormData({ ...formData, assignment_role: v })} error={errors.assignment_role} options={ASSIGNMENT_ROLES} required />
            </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput label="Hours Worked" name="hours_worked" type="number" step="0.5" value={formData.hours_worked} onChange={(v) => handleCalcChange('hours_worked', v)} error={errors.hours_worked} placeholder="e.g., 8" />
                    <FormInput label="Rate per Hour" name="rate_per_hour" type="number" step="0.01" value={formData.rate_per_hour} onChange={(v) => handleCalcChange('rate_per_hour', v)} error={errors.rate_per_hour} placeholder="e.g., 500" />
                    <FormInput label="Total Amount" name="total_amount" type="number" step="0.01" value={formData.total_amount} onChange={(v) => setFormData({ ...formData, total_amount: v })} error={errors.total_amount} readOnly className="bg-gray-50 dark:bg-slate-800" />
                </div>

                <FormInput label="Status" name="status" type="select" value={formData.status} onChange={(v) => setFormData({ ...formData, status: v })} error={errors.status} options={ASSIGNMENT_STATUS} required />
                <FormInput label="Remarks" name="remarks" type="textarea" rows={2} value={formData.remarks} onChange={(v) => setFormData({ ...formData, remarks: v })} error={errors.remarks} />

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> Add Assignment</Button>
                </div>
            </form>
        </Modal>
    );
}