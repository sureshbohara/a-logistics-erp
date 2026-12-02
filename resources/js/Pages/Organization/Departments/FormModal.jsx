import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Layers } from 'lucide-react';

export default function DepartmentFormModal({ isOpen, onClose, editing, onSuccess, branches = [], managers = [] }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({ 
        department_name: '', 
        department_code: '', 
        branch_id: '', 
        manager_id: '', 
        description: '', 
        is_active: true 
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({ 
                department_name: editing.department_name, 
                department_code: editing.department_code, 
                branch_id: editing.branch_id || '', 
                manager_id: editing.manager_id || '', 
                description: editing.description || '', 
                is_active: editing.is_active 
            });
        } else {
            setFormData({ department_name: '', department_code: '', branch_id: '', manager_id: '', description: '', is_active: true });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('organization.departments.update', editing.id) : route('organization.departments.store');
        router[isEdit ? 'put' : 'post'](url, formData, { 
            preserveScroll: true, 
            onSuccess: () => onSuccess(), 
            onError: (err) => setErrors(err) 
        });
    };

    const branchOptions = branches.map(b => ({ value: b.id, label: b.branch_name }));
    const managerOptions = managers.map(m => ({ value: m.id, label: m.name }));

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Department' : 'Add Department'} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg mb-2">
                    <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">Create a new department within a specific branch.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Department Name" name="department_name" value={formData.department_name} 
                        onChange={(v) => setFormData({ ...formData, department_name: v })} 
                        error={errors.department_name} required placeholder="e.g., Human Resources" 
                    />
                    <FormInput 
                        label="Department Code" name="department_code" value={formData.department_code} 
                        onChange={(v) => setFormData({ ...formData, department_code: v.toUpperCase() })} 
                        error={errors.department_code} required placeholder="e.g., HR" 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Branch" name="branch_id" type="select" value={formData.branch_id} 
                        onChange={(v) => setFormData({ ...formData, branch_id: v })} 
                        error={errors.branch_id} options={branchOptions} placeholder="Select a branch" 
                    />
                    <FormInput 
                        label="Department Manager" name="manager_id" type="select" value={formData.manager_id} 
                        onChange={(v) => setFormData({ ...formData, manager_id: v })} 
                        error={errors.manager_id} options={managerOptions} placeholder="Select a manager" 
                    />
                </div>

                <FormInput 
                    label="Description" name="description" type="textarea" rows={3} value={formData.description} 
                    onChange={(v) => setFormData({ ...formData, description: v })} 
                    error={errors.description} placeholder="Brief description of the department's role..." 
                />

                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                    <input type="checkbox" checked={formData.is_active} 
                        onChange={e => setFormData({ ...formData, is_active: e.target.checked })} 
                        className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                </label>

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