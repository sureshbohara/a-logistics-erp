import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { FolderTree, Save } from 'lucide-react';

import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

const DOCUMENT_TYPES = [
    { value: 'Expense', label: 'Expense' },
    { value: 'PurchaseOrder', label: 'Purchase Order' },
    { value: 'Payment', label: 'Payment' },
    { value: 'LeaveRequest', label: 'Leave Request' },
    { value: 'Bill', label: 'Bill' },
    { value: 'Invoice', label: 'Invoice' },
];


export default function WorkflowFormModal({
    isOpen,
    onClose,
    editing,
    onSuccess,
}) {
    const isEdit = Boolean(editing);

    const initialForm = {
        workflow_name: '',
        document_type: 'Expense',
        description: '',
        is_active: true,
    };

    const [formData, setFormData] = useState(initialForm);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({
                workflow_name: editing.workflow_name || '',
                document_type: editing.document_type || 'Expense',
                description: editing.description || '',
                is_active: Boolean(editing.is_active),
            });
        } else {
            setFormData(initialForm);
        }

        setErrors({});
    }, [editing, isOpen]);

   
    const updateField = (field, value) => {
        setFormData((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

 
    const handleSubmit = (event) => {
        event.preventDefault();

        const url = isEdit
            ? route('approval.workflows.update', editing.id)
            : route('approval.workflows.store');

        const method = isEdit ? 'put' : 'post';

        router[method](url, formData, {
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
            title={isEdit ? 'Edit Workflow' : 'New Workflow'}
            size="md"
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-4"
            >
                <div className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-900/20">
                    <FolderTree className="h-5 w-5 text-blue-600 dark:text-blue-400" />

                    <p className="text-sm text-blue-700 dark:text-blue-300">
                        Define approval steps for specific document types.
                    </p>
                </div>

                <FormInput
                    label="Workflow Name"
                    name="workflow_name"
                    value={formData.workflow_name}
                    onChange={(value) => updateField(
                        'workflow_name',
                        value
                    )}
                    error={errors.workflow_name}
                    required
                    placeholder="Example: Expense Approval Flow"
                />

                <FormInput
                    label="Document Type"
                    name="document_type"
                    type="select"
                    value={formData.document_type}
                    onChange={(value) => updateField(
                        'document_type',
                        value
                    )}
                    error={errors.document_type}
                    options={DOCUMENT_TYPES}
                    required
                />

                <FormInput
                    label="Description"
                    name="description"
                    type="textarea"
                    rows={3}
                    value={formData.description}
                    onChange={(value) => updateField(
                        'description',
                        value
                    )}
                    error={errors.description}
                    placeholder="Describe when this workflow should be used..."
                />

                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 p-3 hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Active
                    </span>

                    <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(event) => updateField(
                            'is_active',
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
                        {isEdit ? 'Update Workflow' : 'Create Workflow'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}