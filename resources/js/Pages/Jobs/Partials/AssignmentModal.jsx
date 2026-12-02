
import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save } from 'lucide-react';
import { formatDate } from '@/utils/date';

const ASSIGNMENT_TYPES = [
    { value: 'ops', label: 'Operations' },
    { value: 'docs', label: 'Documentation' },
    { value: 'finance', label: 'Finance' },
    { value: 'customs', label: 'Customs' },
    { value: 'transport', label: 'Transport' },
];

const STATUS_OPTIONS = [
    { value: 'pending', label: 'Pending' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
];

const initialFormData = {
    employee_id: '',
    department_id: '',
    assignment_type: 'ops',
    due_date: '',
    status: 'pending',
    remarks: '',
};

export default function AssignmentModal({
    isOpen,
    onClose,
    job,
    assignment,
    employees = [],
    departments = [],
}) {
    const isEdit = !!assignment;

    const [formData, setFormData] = useState(initialFormData);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (assignment) {
            setFormData({
                employee_id: assignment.employee_id ?? '',
                department_id: assignment.department_id ?? '',
                assignment_type: assignment.assignment_type ?? 'ops',
                due_date: formatDate(assignment.due_date),
                status: assignment.status ?? 'pending',
                remarks: assignment.remarks ?? '',
            });
        } else {
            setFormData(initialFormData);
        }

        setErrors({});
    }, [assignment, isOpen]);

    const handleChange = (name, value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));

        setErrors(prev => ({
            ...prev,
            [name]: '',
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const url = isEdit
            ? route('jobs.assignments.update', [job.id, assignment.id])
            : route('jobs.assignments.store', job.id);

        const method = isEdit ? 'put' : 'post';

        router[method](url, formData, {
            preserveScroll: true,

            onSuccess: () => {
                onClose();
                setFormData(initialFormData);
                setErrors({});
            },

            onError: (err) => {
                setErrors(err);
            },
        });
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
                        onChange={(v) => handleChange('employee_id', v)}
                        error={errors.employee_id}
                        options={employees.map(e => ({
                            value: e.id,
                            label: `${e.first_name} ${e.last_name}`,
                        }))}
                        required
                    />

                    <FormInput
                        label="Department"
                        name="department_id"
                        type="select"
                        value={formData.department_id}
                        onChange={(v) => handleChange('department_id', v)}
                        error={errors.department_id}
                        options={departments.map(d => ({
                            value: d.id,
                            label: d.department_name,
                        }))}
                        required
                    />

                </div>

        
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <FormInput
                        label="Assignment Type"
                        name="assignment_type"
                        type="select"
                        value={formData.assignment_type}
                        onChange={(v) => handleChange('assignment_type', v)}
                        error={errors.assignment_type}
                        options={ASSIGNMENT_TYPES}
                        required
                    />

                    <FormInput
                        label="Status"
                        name="status"
                        type="select"
                        value={formData.status}
                        onChange={(v) => handleChange('status', v)}
                        error={errors.status}
                        options={STATUS_OPTIONS}
                        required
                    />

                </div>

              
                <FormInput
                    label="Due Date"
                    name="due_date"
                    type="date"
                    value={formData.due_date}
                    onChange={(v) => handleChange('due_date', v)}
                    error={errors.due_date}
                />

         
                <FormInput
                    label="Remarks"
                    name="remarks"
                    type="textarea"
                    rows={2}
                    value={formData.remarks}
                    onChange={(v) => handleChange('remarks', v)}
                    error={errors.remarks}
                />

           
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">

                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>

                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" />
                        {isEdit ? 'Update' : 'Add'}
                    </Button>

                </div>

            </form>
        </Modal>
    );
}
