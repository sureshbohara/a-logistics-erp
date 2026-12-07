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


const toDateTimeLocal = (value) => {
    if (!value) return '';
    return String(value).replace(' ', 'T').slice(0, 16);
};

const emptyForm = {
    employee_id: '',
    assignment_role: 'laborer',
    hours_worked: '',
    rate_per_hour: '',
    total_amount: '',
    status: 'assigned',
    completed_at: '',
    remarks: '',
};

export default function AssignmentModal({ isOpen, onClose, carryingOperation, employees = [], assignment = null }) {
    const isEdit = !!assignment;

    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

   
    useEffect(() => {
        if (!isOpen) return;

        if (assignment) {
            setFormData({
                employee_id: assignment.employee_id ?? '',
                assignment_role: assignment.assignment_role ?? 'laborer',
                hours_worked: assignment.hours_worked ?? '',
                rate_per_hour: assignment.rate_per_hour ?? '',
                total_amount: assignment.total_amount ?? '',
                status: assignment.status ?? 'assigned',
                completed_at: toDateTimeLocal(assignment.completed_at),
                remarks: assignment.remarks ?? '',
            });
        } else {
            setFormData(emptyForm);
        }

        setErrors({});
        setProcessing(false);
    }, [isOpen, assignment]);

    const handleCalcChange = (field, value) => {
        const hours = field === 'hours_worked' ? parseFloat(value) || 0 : parseFloat(formData.hours_worked) || 0;
        const rate = field === 'rate_per_hour' ? parseFloat(value) || 0 : parseFloat(formData.rate_per_hour) || 0;

        setFormData(prev => ({
            ...prev,
            [field]: value,
            total_amount: (hours * rate).toFixed(2),
        }));
    };

    const handleStatusChange = (value) => {
        setFormData(prev => ({
            ...prev,
            status: value,
            completed_at: value === 'completed'
                ? (prev.completed_at || new Date().toISOString().slice(0, 16))
                : '',
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setProcessing(true);
         const url = isEdit
            ? route('transport.carrying.assignments.update', [carryingOperation.id, assignment.id])
            : route('transport.carrying.assignments.store', carryingOperation.id);

            const options = {
                preserveScroll: true,
                onSuccess: () => {
                    setProcessing(false);
                    onClose();
                },
                onError: (err) => {
                    setErrors(err);
                    setProcessing(false);
                },
                onFinish: () => setProcessing(false),
            };
            if (isEdit) {
                router.put(url, formData, options);
            } else {
                router.post(url, formData, options);
            }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? 'Edit Assignment' : 'Add Assignment'}
            size="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Employee"
                        name="employee_id"
                        type="select"
                        value={formData.employee_id}
                        onChange={(v) => setFormData({ ...formData, employee_id: v })}
                        error={errors.employee_id}
                        options={employees}
                        required
                    />
                    <FormInput
                        label="Role"
                        name="assignment_role"
                        type="select"
                        value={formData.assignment_role}
                        onChange={(v) => setFormData({ ...formData, assignment_role: v })}
                        error={errors.assignment_role}
                        options={ASSIGNMENT_ROLES}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput
                        label="Hours Worked"
                        name="hours_worked"
                        type="number"
                        step="0.5"
                        value={formData.hours_worked}
                        onChange={(v) => handleCalcChange('hours_worked', v)}
                        error={errors.hours_worked}
                        placeholder="e.g., 8"
                    />
                    <FormInput
                        label="Rate per Hour"
                        name="rate_per_hour"
                        type="number"
                        step="0.01"
                        value={formData.rate_per_hour}
                        onChange={(v) => handleCalcChange('rate_per_hour', v)}
                        error={errors.rate_per_hour}
                        placeholder="e.g., 500"
                    />
                    <FormInput
                        label="Total Amount"
                        name="total_amount"
                        type="number"
                        step="0.01"
                        value={formData.total_amount}
                        onChange={(v) => setFormData({ ...formData, total_amount: v })}
                        error={errors.total_amount}
                        readOnly
                        className="bg-gray-50 dark:bg-slate-800"
                    />
                </div>

                <FormInput
                    label="Status"
                    name="status"
                    type="select"
                    value={formData.status}
                    onChange={handleStatusChange}
                    error={errors.status}
                    options={ASSIGNMENT_STATUS}
                    required
                />

                {formData.status === 'completed' && (
                    <FormInput
                        label="Completed Date"
                        name="completed_at"
                        type="datetime-local"
                        value={formData.completed_at}
                        onChange={(v) => setFormData({ ...formData, completed_at: v })}
                        error={errors.completed_at}
                    />
                )}

                <FormInput
                    label="Remarks"
                    name="remarks"
                    type="textarea"
                    rows={2}
                    value={formData.remarks}
                    onChange={(v) => setFormData({ ...formData, remarks: v })}
                    error={errors.remarks}
                />

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary" isLoading={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {isEdit ? 'Update Assignment' : 'Add Assignment'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}