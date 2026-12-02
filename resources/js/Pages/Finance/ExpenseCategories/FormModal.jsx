import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { Save, Layers } from 'lucide-react';

export default function ExpenseCategoryFormModal({ isOpen, onClose, editing, parents = [], accounts = [] }) {
    const isEdit = !!editing;
    const [formData, setFormData] = useState({
        parent_id: '', category_code: '', category_name: '',
        description: '', expense_account_id: '', is_active: true,
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editing) {
            setFormData({
                parent_id: editing.parent_id ?? '',
                category_code: editing.category_code ?? '',
                category_name: editing.category_name ?? '',
                description: editing.description ?? '',
                expense_account_id: editing.expense_account_id ?? '',
                is_active: editing.is_active ?? true,
            });
        } else {
            setFormData({
                parent_id: '', category_code: '', category_name: '',
                description: '', expense_account_id: '', is_active: true,
            });
        }
        setErrors({});
    }, [editing, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? route('finance.expense-categories.update', editing.id)
            : route('finance.expense-categories.store');
        const method = isEdit ? 'put' : 'post';
        router[method](url, formData, {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (err) => setErrors(err),
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Category' : 'Add Category'} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 rounded-lg">
                    <Layers className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-blue-700">Expense categories for reimbursement tracking.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Category Code" name="category_code" value={formData.category_code} onChange={(v) => setFormData({ ...formData, category_code: v.toUpperCase() })} error={errors.category_code} required placeholder="e.g., TRAVEL" />
                    <FormInput label="Category Name" name="category_name" value={formData.category_name} onChange={(v) => setFormData({ ...formData, category_name: v })} error={errors.category_name} required placeholder="e.g., Travel Expenses" />
                </div>

                <FormInput label="Parent Category" name="parent_id" type="select" value={formData.parent_id} onChange={(v) => setFormData({ ...formData, parent_id: v })} error={errors.parent_id} options={parents.map(p => ({ value: p.id, label: `${p.category_code} - ${p.category_name}` }))} />

                <FormInput label="Expense Account" name="expense_account_id" type="select" value={formData.expense_account_id} onChange={(v) => setFormData({ ...formData, expense_account_id: v })} error={errors.expense_account_id} options={accounts.map(a => ({ value: a.id, label: `${a.account_code} - ${a.account_name}` }))} />

                <FormInput label="Description" name="description" type="text" value={formData.description} onChange={(v) => setFormData({ ...formData, description: v })} error={errors.description} />

                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} className="w-4 h-4 rounded text-emerald-600" />
                    <span className="text-sm">Active</span>
                </label>

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="primary"><Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}</Button>
                </div>
            </form>
        </Modal>
    );
}