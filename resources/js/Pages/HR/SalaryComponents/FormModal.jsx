import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, DollarSign } from 'lucide-react';

const COMPONENT_TYPES = [
    { value: 'earning', label: 'Earning (Basic, Allowance)' },
    { value: 'deduction', label: 'Deduction (Tax, PF, Loan)' },
    { value: 'employer_contribution', label: 'Employer Contribution (SSF, etc.)' },
];

const CALCULATION_TYPES = [
    { value: 'fixed', label: 'Fixed Amount' },
    { value: 'percentage_of_basic', label: '% of Basic Salary' },
    { value: 'percentage_of_gross', label: '% of Gross Salary' },
    { value: 'formula', label: 'Custom Formula' },
];

export default function SalaryComponentFormModal({ isOpen, onClose, editing, onSuccess }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({
        component_code: '', component_name: '', component_type: 'earning',
        calculation_type: 'fixed', default_value: 0, is_taxable: false, 
        is_statutory: false, is_active: true, description: ''
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({
                component_code: editing.component_code,
                component_name: editing.component_name,
                component_type: editing.component_type,
                calculation_type: editing.calculation_type,
                default_value: editing.default_value,
                is_taxable: editing.is_taxable,
                is_statutory: editing.is_statutory,
                is_active: editing.is_active,
                description: editing.description || ''
            });
        } else {
            setFormData({ component_code: '', component_name: '', component_type: 'earning', calculation_type: 'fixed', default_value: 0, is_taxable: false, is_statutory: false, is_active: true, description: '' });
        }
        setErrors({});
    }, [editing, isOpen]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? 'put' : 'post';
        const url = isEdit ? route('hr.salary-components.update', editing.id) : route('hr.salary-components.store');
        router[method](url, formData, { preserveScroll: true, onSuccess: () => onSuccess(), onError: (err) => setErrors(err) });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Component' : 'Add Salary Component'} size="lg">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg mb-2">
                    <DollarSign className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">Define earnings, deductions, or employer contributions.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Component Code" name="component_code" value={formData.component_code} onChange={v => setFormData({...formData, component_code: v.toUpperCase()})} error={errors.component_code} required placeholder="e.g., BASIC, PF_EMP" />
                    <FormInput label="Component Name" name="component_name" value={formData.component_name} onChange={v => setFormData({...formData, component_name: v})} error={errors.component_name} required placeholder="e.g., Basic Salary" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Component Type" name="component_type" type="select" value={formData.component_type} onChange={v => setFormData({...formData, component_type: v})} error={errors.component_type} options={COMPONENT_TYPES} required />
                    <FormInput label="Calculation Type" name="calculation_type" type="select" value={formData.calculation_type} onChange={v => setFormData({...formData, calculation_type: v})} error={errors.calculation_type} options={CALCULATION_TYPES} required />
                </div>

                <FormInput label="Default Value (Amount or %)" name="default_value" type="number" step="0.01" value={formData.default_value} onChange={v => setFormData({...formData, default_value: Number(v)})} error={errors.default_value} required placeholder="e.g., 25000 or 10" />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800">
                        <input type="checkbox" checked={formData.is_taxable} onChange={e => setFormData({...formData, is_taxable: e.target.checked})} className="w-4 h-4 rounded text-emerald-600" /> 
                        <span className="text-sm font-medium">Is Taxable?</span>
                    </label>
                    <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800">
                        <input type="checkbox" checked={formData.is_statutory} onChange={e => setFormData({...formData, is_statutory: e.target.checked})} className="w-4 h-4 rounded text-emerald-600" /> 
                        <span className="text-sm font-medium">Is Statutory?</span>
                    </label>
                    <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800">
                        <input type="checkbox" checked={formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked})} className="w-4 h-4 rounded text-emerald-600" /> 
                        <span className="text-sm font-medium">Is Active?</span>
                    </label>
                </div>

                <FormInput label="Description" name="description" type="textarea" rows={2} value={formData.description} onChange={v => setFormData({...formData, description: v})} error={errors.description} placeholder="e.g., Applicable to all full-time employees" />

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}