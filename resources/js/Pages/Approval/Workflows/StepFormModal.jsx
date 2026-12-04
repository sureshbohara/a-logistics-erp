import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { Save, Shield } from 'lucide-react';

import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function StepFormModal({
    isOpen,
    onClose,
    editingStep,
    onSuccess,
    workflowId,
    roles = [],
    departments = [],
}) {
    const isEdit = Boolean(editingStep);

    const initialForm = {
        step_order: '',
        step_name: '',
        role_id: '',
        department_id: '',
        specific_user_id: '',
        is_mandatory: true,
        min_amount: '',
        max_amount: '',
        sla_hours: '',
    };

    const [stepForm, setStepForm] = useState(initialForm);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editingStep) {
            setStepForm({
                step_order: editingStep.step_order ?? '',
                step_name: editingStep.step_name ?? '',
                role_id: editingStep.role_id ?? '',
                department_id: editingStep.department_id ?? '',
                specific_user_id: editingStep.specific_user_id ?? '',
                is_mandatory: Boolean(editingStep.is_mandatory),
                min_amount: editingStep.min_amount ?? '',
                max_amount: editingStep.max_amount ?? '',
                sla_hours: editingStep.sla_hours ?? '',
            });
        } else {
            setStepForm(initialForm);
        }

        setErrors({});
    }, [editingStep, isOpen]);


    const updateField = (field, value) => {
        setStepForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

  
    const handleSubmit = (event) => {
        event.preventDefault();

        const url = isEdit
            ? route('approval.workflows.steps.update', {
                workflow: workflowId,
                step: editingStep.id,
            })
            : route('approval.workflows.steps.store', {
                workflow: workflowId,
            });

        const method = isEdit ? 'put' : 'post';

        router[method](url, stepForm, {
            preserveScroll: true,
            onSuccess: () => {
                setErrors({});
                onSuccess();
            },
            onError: (validationErrors) => {
                setErrors(validationErrors);
            },
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? 'Edit Approval Step' : 'Add Approval Step'}
            size="xl"
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-4"
            >
                <div className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-900/20">
                    <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400" />

                    <p className="text-sm text-blue-700 dark:text-blue-300">
                        Configure who can approve this step.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormInput
                        label="Step Order"
                        name="step_order"
                        type="number"
                        value={stepForm.step_order}
                        onChange={(value) => updateField(
                            'step_order',
                            value
                        )}
                        error={errors.step_order}
                        required
                    />

                    <FormInput
                        label="Step Name"
                        name="step_name"
                        value={stepForm.step_name}
                        onChange={(value) => updateField(
                            'step_name',
                            value
                        )}
                        error={errors.step_name}
                        placeholder="Example: Manager Approval"
                        required
                    />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormInput
                        label="Approver Role"
                        name="role_id"
                        type="select"
                        value={stepForm.role_id}
                        onChange={(value) => updateField(
                            'role_id',
                            value
                        )}
                        error={errors.role_id}
                        options={roles}
                        placeholder="Select a role"
                    />

                    <FormInput
                        label="Department"
                        name="department_id"
                        type="select"
                        value={stepForm.department_id}
                        onChange={(value) => updateField(
                            'department_id',
                            value
                        )}
                        error={errors.department_id}
                        options={departments}
                        placeholder="Select a department"
                    />
                </div>

                <FormInput
                    label="Specific Approver User ID"
                    name="specific_user_id"
                    value={stepForm.specific_user_id}
                    onChange={(value) => updateField(
                        'specific_user_id',
                        value
                    )}
                    error={errors.specific_user_id}
                    placeholder="Optional user UUID"
                />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <FormInput
                        label="Minimum Amount"
                        name="min_amount"
                        type="number"
                        value={stepForm.min_amount}
                        onChange={(value) => updateField(
                            'min_amount',
                            value
                        )}
                        error={errors.min_amount}
                        placeholder="0.00"
                    />

                    <FormInput
                        label="Maximum Amount"
                        name="max_amount"
                        type="number"
                        value={stepForm.max_amount}
                        onChange={(value) => updateField(
                            'max_amount',
                            value
                        )}
                        error={errors.max_amount}
                        placeholder="0.00"
                    />

                    <FormInput
                        label="SLA (Hours)"
                        name="sla_hours"
                        type="number"
                        value={stepForm.sla_hours}
                        onChange={(value) => updateField(
                            'sla_hours',
                            value
                        )}
                        error={errors.sla_hours}
                        placeholder="24"
                    />
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 p-3 hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Mandatory Step
                    </span>

                    <input
                        type="checkbox"
                        checked={stepForm.is_mandatory}
                        onChange={(event) => updateField(
                            'is_mandatory',
                            event.target.checked
                        )}
                        className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                </label>

                <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-slate-700">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="primary"
                    >
                        <Save className="mr-1.5 h-4 w-4" />
                        {isEdit ? 'Update Step' : 'Add Step'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}