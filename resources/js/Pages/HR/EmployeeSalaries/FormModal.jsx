import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Info } from 'lucide-react';

const emptyForm = {
    employee_id: '',
    salary_component_id: '',
    amount: 0,
    effective_from: new Date().toISOString().slice(0, 10),
    effective_to: '',
    is_active: true,
};

export default function EmployeeSalaryFormModal({
    isOpen, onClose, editing, onSuccess, employees = [], components = [],
}) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    // Reset / load when opening
    useEffect(() => {
        if (!isOpen) return;

        if (editing) {
            setFormData({
                employee_id: editing.employee_id ?? '',
                salary_component_id: editing.salary_component_id ?? '',
                amount: editing.amount ?? 0,
                effective_from: editing.effective_from ?? '',
                effective_to: editing.effective_to ?? '',
                is_active: !!editing.is_active,
            });
        } else {
            setFormData({ ...emptyForm });
        }
        setErrors({});
        setProcessing(false);
    }, [editing, isOpen]);

    const selectedComponent = components.find((c) => c.id === formData.salary_component_id);
    const isFixed = selectedComponent?.calculation_type === 'fixed';

    // Auto-fill amount from component default when creating
    const handleComponentChange = (componentId) => {
        const comp = components.find((c) => c.id === componentId);
        setFormData((prev) => ({
            ...prev,
            salary_component_id: componentId,
            amount: !isEdit && comp ? Number(comp.default_value ?? 0) : prev.amount,
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        setProcessing(true);

        const method = isEdit ? 'put' : 'post';
        const url = isEdit
            ? route('hr.employee-salaries.update', { employee_salary: editing.id })
            : route('hr.employee-salaries.store');

        const payload = {
            ...formData,
            amount: Number(formData.amount),
            effective_to: formData.effective_to || null,
        };

        router[method](url, payload, {
            preserveScroll: true,
            onSuccess: () => {
                setProcessing(false);
                onSuccess();
            },
            onError: (err) => {
                setErrors(err);
                setProcessing(false);
            },
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? 'Edit Salary Record' : 'Add Salary Record'}
            size="lg"
        >
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <Info className="w-5 h-5 text-blue-600 shrink-0" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                        Assign a salary component (earning, deduction, or contribution) to an employee with an effective date range.
                    </p>
                </div>

                {/* Employee + Component */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Employee"
                        name="employee_id"
                        type="select"
                        required
                        value={formData.employee_id}
                        onChange={(v) => setFormData({ ...formData, employee_id: v })}
                        error={errors.employee_id}
                        placeholder="Select employee"
                        options={employees.map((e) => ({
                            value: e.id,
                            label: `${e.first_name} ${e.last_name} (${e.employee_code})`,
                        }))}
                    />

                    <FormInput
                        label="Salary Component"
                        name="salary_component_id"
                        type="select"
                        required
                        value={formData.salary_component_id}
                        onChange={handleComponentChange}
                        error={errors.salary_component_id}
                        placeholder="Select component"
                        options={components.map((c) => ({
                            value: c.id,
                            label: `${c.component_name} (${c.component_code})`,
                        }))}
                    />
                </div>

                {/* Component info banner */}
                {selectedComponent && (
                    <div className="flex flex-wrap items-center gap-2 text-xs px-3 py-2 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
                        <span className="font-medium text-gray-700 dark:text-gray-200">Type:</span>
                        <span className="capitalize text-gray-600 dark:text-gray-300">
                            {selectedComponent.component_type?.replace('_', ' ')}
                        </span>
                        <span className="text-gray-400">•</span>
                        <span className="font-medium text-gray-700 dark:text-gray-200">Calculation:</span>
                        <span className="capitalize text-gray-600 dark:text-gray-300">
                            {selectedComponent.calculation_type?.replace(/_/g, ' ')}
                        </span>
                        <span className="text-gray-400">•</span>
                        <span className="font-medium text-gray-700 dark:text-gray-200">Default:</span>
                        <span className="font-mono text-gray-600 dark:text-gray-300">
                            {Number(selectedComponent.default_value ?? 0).toFixed(2)}
                        </span>
                    </div>
                )}

                {/* Amount */}
                <FormInput
                    label={isFixed ? 'Amount' : 'Value'}
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.amount}
                    onChange={(v) => setFormData({ ...formData, amount: v === '' ? '' : Number(v) })}
                    error={errors.amount}
                    placeholder={isFixed ? 'e.g., 25000' : 'e.g., 10'}
                />

                {/* Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Effective From"
                        name="effective_from"
                        type="date"
                        required
                        value={formData.effective_from}
                        onChange={(v) => setFormData({ ...formData, effective_from: v })}
                        error={errors.effective_from}
                    />
                    <FormInput
                        label="Effective To (optional)"
                        name="effective_to"
                        type="date"
                        value={formData.effective_to}
                        onChange={(v) => setFormData({ ...formData, effective_to: v })}
                        error={errors.effective_to}
                        placeholder="Leave blank for ongoing"
                    />
                </div>

                {/* Active */}
                <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                    <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">Is Active?</span>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Inactive records are kept but not included in payroll calculations.
                        </p>
                    </div>
                </label>

                {errors.general && (
                    <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
                        {errors.general}
                    </div>
                )}

                {/* Footer */}
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary" disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {processing ? 'Saving...' : isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}