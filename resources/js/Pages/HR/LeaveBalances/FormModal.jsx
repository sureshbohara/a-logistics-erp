import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Wallet } from 'lucide-react';

const emptyForm = {
    employee_id: '', leave_type_id: '', year: new Date().getFullYear(),
    allocated: 0, used: 0, pending: 0, carried_forward: 0,
};

export default function LeaveBalanceFormModal({ isOpen, onClose, editing, onSuccess, employees = [], leaveTypes = [] }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        if (editing) {
            setFormData({
                employee_id: editing.employee_id ?? '',
                leave_type_id: editing.leave_type_id ?? '',
                year: editing.year ?? new Date().getFullYear(),
                allocated: Number(editing.allocated ?? 0),
                used: Number(editing.used ?? 0),
                pending: Number(editing.pending ?? 0),
                carried_forward: Number(editing.carried_forward ?? 0),
            });
        } else {
            setFormData({ ...emptyForm });
        }
        setErrors({});
        setProcessing(false);
    }, [editing, isOpen]);

    // Live preview
    const available = Math.max(0,
        Number(formData.allocated ?? 0) + Number(formData.carried_forward ?? 0)
        - Number(formData.used ?? 0) - Number(formData.pending ?? 0)
    );

    const submit = (e) => {
        e.preventDefault();
        setProcessing(true);

        const method = isEdit ? 'put' : 'post';
        const url = isEdit
            ? route('hr.leave-balances.update', { leave_balance: editing.id })
            : route('hr.leave-balances.store');

        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => { setProcessing(false); onSuccess(); },
            onError: (err) => { setErrors(err); setProcessing(false); },
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}
            title={isEdit ? 'Edit Leave Balance' : 'Add Leave Balance'} size="lg">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <Wallet className="w-5 h-5 text-blue-600 shrink-0" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                        Available balance auto-calculates as <strong>Allocated + Carried Forward − Used − Pending</strong>.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Employee" name="employee_id" type="select" required
                        value={formData.employee_id}
                        onChange={(v) => setFormData({ ...formData, employee_id: v })}
                        error={errors.employee_id}
                        placeholder="Select employee"
                        options={employees.map((e) => ({
                            value: e.id,
                            label: `${e.first_name} ${e.last_name} (${e.employee_code})`,
                        }))} />

                    <FormInput label="Leave Type" name="leave_type_id" type="select" required
                        value={formData.leave_type_id}
                        onChange={(v) => setFormData({ ...formData, leave_type_id: v })}
                        error={errors.leave_type_id}
                        placeholder="Select leave type"
                        options={leaveTypes.map((lt) => ({ value: lt.id, label: lt.leave_name }))} />
                </div>

                <FormInput label="Year" name="year" type="number" required min="2000" max="2100"
                    value={formData.year}
                    onChange={(v) => setFormData({ ...formData, year: Number(v) })}
                    error={errors.year} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Allocated" name="allocated" type="number" step="0.5" min="0"
                        value={formData.allocated}
                        onChange={(v) => setFormData({ ...formData, allocated: Number(v) })}
                        error={errors.allocated} />
                    <FormInput label="Carried Forward" name="carried_forward" type="number" step="0.5" min="0"
                        value={formData.carried_forward}
                        onChange={(v) => setFormData({ ...formData, carried_forward: Number(v) })}
                        error={errors.carried_forward} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Used" name="used" type="number" step="0.5" min="0"
                        value={formData.used}
                        onChange={(v) => setFormData({ ...formData, used: Number(v) })}
                        error={errors.used} />
                    <FormInput label="Pending" name="pending" type="number" step="0.5" min="0"
                        value={formData.pending}
                        onChange={(v) => setFormData({ ...formData, pending: Number(v) })}
                        error={errors.pending} />
                </div>

                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                    <span className="text-sm text-emerald-700 dark:text-emerald-300">Available:</span>
                    <strong className="text-emerald-900 dark:text-emerald-100 text-lg">{available.toFixed(2)} days</strong>
                </div>

                {errors.general && (
                    <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
                        {errors.general}
                    </div>
                )}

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